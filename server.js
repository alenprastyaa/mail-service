import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import nodemailer from 'nodemailer'

const app = express()
const port = Number(process.env.MAILER_PORT || 6200)
const emailUser = process.env.EMAIL_USER?.trim()
const emailPass = process.env.EMAIL_PASS?.trim()

if (!emailUser || !emailPass) {
  console.error('Mailer env invalid:', {
    EMAIL_USER_loaded: Boolean(emailUser),
    EMAIL_PASS_loaded: Boolean(emailPass),
  })
  process.exit(1)
}

app.use(cors())
app.use(express.json())

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: emailUser,
    pass: emailPass,
  },
})

app.get('/health', (_req, res) => {
  res.json({ success: true, message: 'Mailer service is running' })
})

app.post('/send', async (req, res) => {
  const { to, subject, text, html } = req.body ?? {}

  if (!to || !subject || (!text && !html)) {
    return res.status(400).json({
      success: false,
      message: 'Field to, subject, dan text/html wajib diisi',
    })
  }

  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
      to,
      subject,
      text,
      html,
    })

    return res.json({
      success: true,
      message: 'Email berhasil dikirim',
    })
  } catch (error) {
    console.error('Mailer send failed:', {
      to,
      subject,
      error: error instanceof Error ? error.message : error,
    })

    return res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : 'Gagal mengirim email',
    })
  }
})

app.listen(port, () => {
  console.log(`Mailer service listening on port ${port}`)
})
