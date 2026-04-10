import express from 'express'
import nodemailer from 'nodemailer'
import cors from 'cors'
import dotenv from 'dotenv'

dotenv.config()

const app = express()

app.use(cors())
app.use(express.json())

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
})

app.post('/enviar-correo-pago', async (req, res) => {
  try {
    const {
      correoCliente,
      nombreCliente,
      numeroFactura,
      valorPago,
      fechaPago,
      comprobanteUrl
    } = req.body

    if (!correoCliente) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Falta el correo del cliente'
      })
    }

    const html = `
      <div style="font-family: Arial, sans-serif; background: #0f172a; padding: 30px; color: #ffffff;">
        <div style="max-width: 650px; margin: auto; background: #020617; border-radius: 18px; overflow: hidden; border: 1px solid rgba(255,255,255,0.08); box-shadow: 0 8px 25px rgba(0,0,0,0.25);">
          <div style="background: linear-gradient(135deg, #2563eb, #7c3aed); padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; color: #ffffff;">
              W-RED TECHNOLOGY
            </h1>
            <p style="margin: 8px 0 0 0; color: #e0e7ff; font-size: 15px;">
              Confirmación de pago recibido
            </p>
          </div>

          <div style="padding: 28px;">
            <p style="margin-top: 0; font-size: 16px; color: #ffffff;">
              Hola <strong>${nombreCliente || 'Cliente'}</strong>,
            </p>

            <p style="font-size: 15px; line-height: 1.7; color: #cbd5e1;">
              Hemos recibido tu pago correctamente.
            </p>

            <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 18px; margin-top: 20px;">
              <p style="margin: 8px 0; color: #ffffff;"><strong>Factura:</strong> ${numeroFactura || 'N/A'}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Valor pagado:</strong> $${Number(valorPago || 0).toLocaleString()}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Fecha:</strong> ${fechaPago || 'N/A'}</p>
            </div>

            ${
              comprobanteUrl
                ? `<div style="margin-top: 25px; text-align: center;">
                    <a href="${comprobanteUrl}" target="_blank"
                      style="display: inline-block; padding: 12px 18px; background: linear-gradient(135deg, #16a34a, #15803d); color: #ffffff; text-decoration: none; border-radius: 10px; font-weight: bold;">
                      Ver comprobante
                    </a>
                  </div>`
                : ''
            }
          </div>
        </div>
      </div>
    `

    await transporter.sendMail({
      from: `"W-RED TECHNOLOGY" <${process.env.EMAIL_USER}>`,
      to: correoCliente,
      subject: 'Confirmación de pago',
      html
    })

    return res.json({
      ok: true,
      mensaje: 'Correo de pago enviado correctamente'
    })
  } catch (error) {
    console.error('Error enviando correo de pago:', error)
    return res.status(500).json({
      ok: false,
      mensaje: 'Error enviando correo de pago'
    })
  }
})

app.post('/enviar-correo-factura', async (req, res) => {
  try {
    const {
      correoCliente,
      nombreCliente,
      numeroFactura,
      periodo,
      fechaEmision,
      fechaVencimiento,
      total,
      saldoPendiente,
      estado
    } = req.body

    if (!correoCliente) {
      return res.status(400).json({
        ok: false,
        mensaje: 'Falta el correo del cliente'
      })
    }

    const html = `
      <div style="font-family: Arial, sans-serif; background: #0f172a; padding: 30px; color: #ffffff;">
        <div style="max-width: 650px; margin: auto; background: #020617; border-radius: 18px; overflow: hidden; border: 1px solid rgba(255,255,255,0.08); box-shadow: 0 8px 25px rgba(0,0,0,0.25);">
          <div style="background: linear-gradient(135deg, #2563eb, #7c3aed); padding: 24px; text-align: center;">
            <h1 style="margin: 0; font-size: 28px; color: #ffffff;">
              W-RED TECHNOLOGY
            </h1>
            <p style="margin: 8px 0 0 0; color: #e0e7ff; font-size: 15px;">
              Nueva factura generada
            </p>
          </div>

          <div style="padding: 28px;">
            <p style="margin-top: 0; font-size: 16px; color: #ffffff;">
              Hola <strong>${nombreCliente || 'Cliente'}</strong>,
            </p>

            <div style="background: rgba(255,255,255,0.04); border: 1px solid rgba(255,255,255,0.06); border-radius: 14px; padding: 18px; margin-top: 20px;">
              <p style="margin: 8px 0; color: #ffffff;"><strong>Factura:</strong> ${numeroFactura || 'N/A'}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Período:</strong> ${periodo || 'N/A'}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Fecha de emisión:</strong> ${fechaEmision || 'N/A'}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Fecha de vencimiento:</strong> ${fechaVencimiento || 'N/A'}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Total:</strong> $${Number(total || 0).toLocaleString()}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Saldo pendiente:</strong> $${Number(saldoPendiente || 0).toLocaleString()}</p>
              <p style="margin: 8px 0; color: #ffffff;"><strong>Estado:</strong> ${estado || 'Pendiente'}</p>
            </div>
          </div>
        </div>
      </div>
    `

    await transporter.sendMail({
      from: `"W-RED TECHNOLOGY" <${process.env.EMAIL_USER}>`,
      to: correoCliente,
      subject: `Factura generada ${numeroFactura || ''}`.trim(),
      html
    })

    return res.json({
      ok: true,
      mensaje: 'Correo de factura enviado correctamente'
    })
  } catch (error) {
    console.error('Error enviando correo de factura:', error)
    return res.status(500).json({
      ok: false,
      mensaje: 'Error enviando correo de factura'
    })
  }
})

app.get('/', (_req, res) => {
  res.send('Servidor de correo W-RED TECHNOLOGY funcionando')
})

const PORT = process.env.PORT || 3001

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`)
})