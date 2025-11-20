import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import midtransClient from 'midtrans-client';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const snap = new midtransClient.Snap({
  isProduction: process.env.MIDTRANS_IS_PRODUCTION === 'true',
  serverKey: process.env.MIDTRANS_SERVER_KEY || '',
});

app.get('/', (req, res) => {
  res.json({ message: 'Midtrans backend is running' });
});

app.post('/api/create-transaction', async (req, res) => {
  try {
    const {
      order_id,
      gross_amount,
      customer_details,
      item_details,
    } = req.body;

    const parameter = {
      transaction_details: {
        order_id: order_id || `ORDER-${Date.now()}`,
        gross_amount: Number(gross_amount) || 0,
      },
      credit_card: {
        secure: true,
      },
      customer_details: customer_details || {},
      item_details: item_details || [],
    };

    const transaction = await snap.createTransaction(parameter);

    return res.json({
      snap_token: transaction.token,
      redirect_url: transaction.redirect_url,
    });
  } catch (error) {
    console.error('Midtrans create-transaction error:', error);
    return res.status(500).json({
      message: 'Failed to create transaction',
    });
  }
});

app.post('/api/midtrans/notification', async (req, res) => {
  try {
    const notificationJson = req.body;
    console.log('Midtrans notification:', notificationJson);

    // TODO: di sini nanti kamu update status order di database

    res.status(200).json({ message: 'OK' });
  } catch (error) {
    console.error('Midtrans notification error:', error);
    res.status(500).json({ message: 'Notification error' });
  }
});

app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});