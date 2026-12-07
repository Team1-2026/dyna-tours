<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>{{ $details['source'] ?? 'Website Enquiry' }} - Dynatours</title>
</head>
<body style="margin:0;padding:0;background-color:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#1e293b;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f1f5f9;padding:28px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="620" cellspacing="0" cellpadding="0" style="max-width:620px;width:100%;background-color:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td style="background:linear-gradient(135deg,#0c2745 0%,#163b66 100%);padding:24px 28px;">
              <p style="margin:0;color:#f8fafc;font-size:12px;text-transform:uppercase;letter-spacing:1.2px;font-weight:700;">
                {{ $isForwarded ? 'Auto-Forwarded Enquiry' : 'New Website Enquiry' }}
              </p>
              <h1 style="margin:6px 0 0;color:#ffffff;font-size:21px;font-weight:700;">
                {{ $details['source'] ?? 'Website Enquiry' }}
                @if(!empty($details['enquiry_id']))
                  <span style="font-weight:400;color:#cbd5e1;font-size:15px;">#{{ $details['enquiry_id'] }}</span>
                @endif
              </h1>
            </td>
          </tr>

          @if($isForwarded)
          <tr>
            <td style="background-color:#fef3c7;padding:10px 28px;border-bottom:1px solid #fde68a;font-size:13px;color:#92400e;">
              Forwarded from <strong>{{ config('mail.enquiry_routing.intake_address', 'enquiry@dynatours.com') }}</strong> to <strong>{{ config('mail.enquiry_routing.forward_address', 'dynatoursdigital@gmail.com') }}</strong>.
            </td>
          </tr>
          @endif

          <tr>
            <td style="padding:26px 28px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="8" style="border-collapse:collapse;font-size:14px;">
                <tr>
                  <td style="width:160px;font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Customer Name</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['name'] ?? '-' }}</td>
                </tr>
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Email</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">
                    <a href="mailto:{{ $details['email'] ?? '' }}" style="color:#0c2745;text-decoration:none;font-weight:600;">{{ $details['email'] ?? '-' }}</a>
                  </td>
                </tr>
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Phone</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['phone'] ?? '-' }}</td>
                </tr>
                @if(!empty($details['target']))
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Subject / Package</td>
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
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Travellers</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;">{{ $details['travellers'] }}</td>
                </tr>
                @endif
                @if(!empty($details['page_url']))
                <tr>
                  <td style="font-weight:700;color:#475569;border-bottom:1px solid #e2e8f0;">Page URL</td>
                  <td style="color:#0f172a;border-bottom:1px solid #e2e8f0;word-break:break-all;">{{ $details['page_url'] }}</td>
                </tr>
                @endif
              </table>

              <div style="margin-top:20px;padding:16px;background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;">
                <div style="font-size:12px;font-weight:700;text-transform:uppercase;color:#475569;margin-bottom:6px;">
                  Enquiry Message / Details
                </div>
                <div style="font-size:14px;line-height:1.6;color:#0f172a;white-space:pre-line;">{{ !empty($details['message']) ? $details['message'] : 'No additional notes provided.' }}</div>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background-color:#f8fafc;padding:16px 28px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b;text-align:center;">
              Submitted at {{ $details['submitted_at'] ?? now()->toDateTimeString() }} UTC &bull; Dynatours Enquiry System
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
