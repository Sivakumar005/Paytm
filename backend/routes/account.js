const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const { Account } = require('../db');
const mongoose = require('mongoose');
const router = express.Router();

router.get('/balance', authMiddleware, async (req, res) => {
    try {
        const account = await Account.findOne({ userId: req.userId });
        
        if (!account) {
            return res.status(404).json({
                msg: "Account not found"
            });
        }

        res.json({
            balance: account.balance
        });
    } catch (error) {
        res.status(500).json({
            msg: "Error fetching balance"
        });
    }
});

router.post('/transfer', authMiddleware, async (req, res) => {
    const session = await mongoose.startSession();
    
    try {
        session.startTransaction();
        
        const { amount, to } = req.body;

        if (!amount || amount <= 0) {
            await session.abortTransaction();
            return res.status(400).json({
                msg: "Invalid amount"
            });
        }

        if (!to || !mongoose.Types.ObjectId.isValid(to)) {
            await session.abortTransaction();
            return res.status(400).json({
                msg: "Invalid recipient user ID"
            });
        }

        if (req.userId === to) {
            await session.abortTransaction();
            return res.status(400).json({
                msg: "Cannot transfer to yourself"
            });
        }

        const account = await Account.findOne({
            userId: req.userId
        }).session(session);

        if (!account || account.balance < amount) {
            await session.abortTransaction();
            return res.status(400).json({
                msg: "Insufficient balance"
            });
        }

        const toAccount = await Account.findOne({
            userId: to
        }).session(session);

        if (!toAccount) {
            await session.abortTransaction();
            return res.status(400).json({
                msg: "Recipient account not found"
            });
        }

        await Account.updateOne(
            { userId: req.userId },
            { $inc: { balance: -amount } }
        ).session(session);

        await Account.updateOne(
            { userId: to },
            { $inc: { balance: amount } }
        ).session(session);

        await session.commitTransaction();

        res.status(200).json({
            msg: "Transfer successful",
            newBalance: account.balance - amount
        });

    } catch (error) {
        await session.abortTransaction();
        
        res.status(500).json({
            msg: "Transfer failed",
            error: error.message
        });
    } finally {
        session.endSession();
    }
});

module.exports = router;