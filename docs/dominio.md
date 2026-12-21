# Dominio del club

Dominio: **elclubdelconstructor.org**

Servidores de nombres que hay que poner en GoDaddy:

- `ns-cloud-b1.googledomains.com`
- `ns-cloud-b2.googledomains.com`
- `ns-cloud-b3.googledomains.com`
- `ns-cloud-b4.googledomains.com`

## Registros que gestiona Google Cloud

| Nombre | Tipo | Valor |
|---|---|---|
| `_dmarc.elclubdelconstructor.org.` | TXT | `"v=DMARC1; p=none;"` |
| `elclubdelconstructor.org.` | A | `199.36.158.100` |
| `elclubdelconstructor.org.` | TXT | `"hosting-site=constructor-del-futuro"` |
| `resend._domainkey.elclubdelconstructor.org.` | TXT | `"p=MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCjg2+/IhkuEj2uHoMDuQgb3cCV…` |
| `rsend.elclubdelconstructor.org.` | CNAME | `send.forge.rmta.net.` |
| `send.elclubdelconstructor.org.` | MX | `10 feedback-smtp.eu-west-1.amazonses.com.` |
| `send.elclubdelconstructor.org.` | TXT | `"v=spf1 include:amazonses.com ~all"` |
| `www.elclubdelconstructor.org.` | CNAME | `constructor-del-futuro.web.app.` |

- Web en el dominio: pedida a Firebase
- Correo en Resend: verified
