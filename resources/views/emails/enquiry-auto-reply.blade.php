<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Thank You for Your Enquiry — Dynatours</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 8px 24px rgba(15,23,42,0.06);">
          <tr>
            <td style="background:linear-gradient(135deg,#0c2745 0%,#163b66 100%);padding:30px 28px;text-align:center;">
              <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:700;letter-spacing:-0.02em;">
                Dyna Tours India
              </h1>
              <p style="margin:8px 0 0;color:#cbd5e1;font-size:14px;">
                Curated Holidays, Group Tours, Flights, Hotels &amp; Visas
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:30px 28px;">
              <h2 style="margin:0 0 12px;color:#0f172a;font-size:20px;font-weight:700;">
                We Have Received Your Enquiry!
              </h2>
              <p style="margin:0 0 14px;font-size:15px;line-height:1.65;color:#475569;">
                Dear {{ $details['name'] ?? 'Traveller' }},
              </p>
              <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:#475569;">
                Thank you for contacting <strong>Dynatours</strong> regarding your <strong>{{ strtolower((string) ($details['source'] ?? 'travel enquiry')) }}</strong>. Our travel specialists are reviewing your request and will reach out shortly with tailored options.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;border-collapse:collapse;font-size:13.5px;margin-bottom:22px;">
                @if(!empty($details['enquiry_id']))
                <tr>
                  <td style="width:150px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Reference ID</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">#{{ $details['enquiry_id'] }}</td>
                </tr>
                @endif
                <tr>
                  <td style="width:150px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Enquiry Type</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['source'] ?? 'Website Enquiry' }}</td>
                </tr>
                @if(!empty($details['target']))
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Selected Item</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['target'] }}</td>
                </tr>
                @endif
                @if(!empty($details['travel_date']))
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Travel Dates</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['travel_date'] }}</td>
                </tr>
                @endif
                @if(!empty($details['travellers']))
                <tr>
                  <td style="font-weight:700;color:#475569;">Travellers</td>
                  <td style="color:#0f172a;">{{ $details['travellers'] }}</td>
                </tr>
                @endif
              </table>

              <div style="text-align:center;margin:24px 0 8px;">
                <a href="https://dynatours.com/holidays" style="display:inline-block;background-color:#e7282b;color:#ffffff;text-decoration:none;font-weight:700;font-size:14px;padding:12px 28px;border-radius:9999px;">
                  Explore More Packages
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:20px 28px;border-top:1px solid #e2e8f0;text-align:center;font-size:12px;color:#64748b;line-height:1.6;">
              <p style="margin:0 0 6px;">
                Questions? Reply to this email or write to <a href="mailto:{{ config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com') }}" style="color:#0c2745;text-decoration:none;font-weight:600;">{{ config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com') }}</a>
              </p>
              <p style="margin:0;">
                &copy; {{ date('Y') }} Dyna Tours India. All rights reserved.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
