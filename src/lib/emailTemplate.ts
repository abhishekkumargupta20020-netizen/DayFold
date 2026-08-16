export interface EmailTemplateProps {
  /** Hidden preview line shown in the inbox list. */
  preheader?: string
  title: string
  subtitle?: string
  /** Raw HTML for the body content. */
  body: string
  ctaLabel?: string
  ctaUrl?: string
  footerNote?: string
}

const BRAND = '#6366f1'
const BG = '#f4f5f7'
const CARD = '#ffffff'
const TEXT = '#1e293b'
const MUTED = '#64748b'
const BORDER = '#e2e8f0'
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

/** Shared color tokens so callers can match the template without redefining values. */
export const EMAIL_COLORS = { brand: BRAND, text: TEXT, muted: MUTED, border: BORDER, bg: BG, card: CARD } as const

const esc = (s: string): string =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/**
 * Renders a full, email-client-safe HTML document: table layout, inline styles,
 * hidden preheader, dark-mode overrides and an MSO-conditional CTA button.
 */
export function renderEmail({ preheader, title, subtitle, body, ctaLabel, ctaUrl, footerNote }: EmailTemplateProps): string {
  const year = new Date().getFullYear()

  const subtitleHtml = subtitle
    ? `<p class="df-muted" style="font-size:15px;line-height:1.5;color:${MUTED};margin:8px 0 0">${esc(subtitle)}</p>`
    : ''

  const ctaHtml =
    ctaLabel && ctaUrl
      ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:28px 0 8px">
           <tr>
             <td align="center">
               <!--[if mso]>
               <v:roundrect xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word" href="${esc(ctaUrl)}" style="height:46px;v-text-anchor:middle;width:190px" arcsize="14%" stroke="f" fillcolor="${BRAND}">
                 <w:anchorlock/>
                 <center style="color:#ffffff;font-family:${FONT};font-size:15px;font-weight:600">${esc(ctaLabel)}</center>
               </v:roundrect>
               <![endif]-->
               <![if !mso]><a href="${esc(ctaUrl)}" target="_blank" rel="noopener" style="display:inline-block;background-color:${BRAND};color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:8px;font-size:15px;font-weight:600;font-family:${FONT}">${esc(ctaLabel)}</a><![endif]>
             </td>
           </tr>
         </table>`
      : ''

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:w="urn:schemas-microsoft-com:office:word">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${esc(title)}</title>
<style>
  body { font-family: ${FONT}; }
  @media (prefers-color-scheme: dark) {
    body { color-scheme: dark; }
    .df-bg { background-color: #0f172a !important; }
    .df-card { background-color: #1e293b !important; }
    .df-border { border-color: #334155 !important; }
    .df-text { color: #e2e8f0 !important; }
    .df-muted { color: #94a3b8 !important; }
    .df-body p { color: #e2e8f0 !important; }
    .df-body a { color: #a5b4fc !important; }
  }
  @media only screen and (max-width: 620px) {
    .df-container { width: 100% !important; max-width: 100% !important; }
    .df-pad { padding: 28px 22px !important; }
  }
</style>
</head>
<body style="margin:0;padding:0;background-color:${BG};color:${TEXT};font-family:${FONT};-webkit-font-smoothing:antialiased">
  <div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${esc(preheader || title)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td class="df-bg" align="center" bgcolor="${BG}" style="background-color:${BG};padding:40px 16px 24px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="df-container" style="width:600px;max-width:600px">
          <tr>
            <td style="padding-bottom:24px">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td valign="middle" align="center" style="width:34px;height:34px;background-color:${BRAND};border-radius:9px;color:#ffffff;font-size:17px;font-weight:700;font-family:${FONT}">&#10003;</td>
                  <td valign="middle" class="df-text" style="padding-left:10px;font-size:18px;font-weight:700;letter-spacing:-0.3px;color:${TEXT};font-family:${FONT}">Dayfold</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td class="df-card df-border" bgcolor="${CARD}" style="background-color:${CARD};border:1px solid ${BORDER};border-radius:14px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td class="df-pad" style="padding:32px 36px">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="df-body">
                      <tr>
                        <td style="padding:0 0 4px">
                          <h1 class="df-text" style="margin:0;font-size:23px;line-height:1.3;font-weight:700;letter-spacing:-0.3px;color:${TEXT};font-family:${FONT}">${esc(title)}</h1>
                          ${subtitleHtml}
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:20px 0 0">${body}</td>
                      </tr>
                      ${ctaHtml ? `<tr><td align="center" style="padding:0">${ctaHtml}</td></tr>` : ''}
                    </table>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
    <tr>
      <td align="center" style="padding:20px 16px 40px">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" class="df-container" style="width:600px;max-width:600px">
          <tr>
            <td>
              <p class="df-muted" style="margin:0;font-size:12px;line-height:1.6;color:${MUTED};text-align:center;font-family:${FONT}">${footerNote ? esc(footerNote) : ''}</p>
              <p class="df-muted" style="margin:8px 0 0;font-size:12px;line-height:1.6;color:${MUTED};text-align:center;font-family:${FONT}">&copy; ${year} Dayfold &middot; Your data stays on this device.</p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}
