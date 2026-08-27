from typing import Any, Dict, List
from app.modules.documents.models import DocumentType

CATALOG_TEMPLATES: List[Dict[str, Any]] = [
    {
        "name": "Enterprise Master Cloud Software Agreement (MSA)",
        "document_type": DocumentType.CONTRACT_MSA,
        "description": "Standard corporate enterprise SaaS master agreement with SLA, GDPR, and liability clauses.",
        "supported_merge_tags": [
            "customer_name",
            "customer_address",
            "effective_date",
            "annual_contract_value",
            "governing_law",
            "signatory_name",
        ],
        "html_template": """
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; padding: 40px; line-height: 1.6; }
    .header { border-bottom: 2px solid #0284c7; padding-bottom: 20px; margin-bottom: 30px; display: flex; justify-content: space-between; }
    .title { font-size: 24px; font-weight: bold; color: #0f172a; }
    .meta { font-size: 13px; color: #64748b; }
    .section { margin-bottom: 24px; }
    .section-title { font-size: 16px; font-weight: bold; color: #0284c7; margin-bottom: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
    .signature-grid { display: flex; justify-content: space-between; margin-top: 60px; padding-top: 20px; border-top: 1px solid #cbd5e1; }
    .sign-box { width: 45%; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="title">MASTER SERVICES AGREEMENT</div>
      <div class="meta">Contract Ref: {{contract_number}}</div>
    </div>
    <div style="text-align: right;">
      <div style="font-weight: bold; color: #0284c7;">NexusCRM Cloud Systems</div>
      <div class="meta">Effective Date: {{effective_date}}</div>
    </div>
  </div>

  <div class="section">
    <div class="section-title">1. PARTIES & RECITALS</div>
    <p>This Master Services Agreement is entered into between <strong>NexusCRM Enterprise Inc.</strong> ("Provider") and <strong>{{customer_name}}</strong> ("Customer") located at {{customer_address}}.</p>
  </div>

  <div class="section">
    <div class="section-title">2. SUBSCRIPTION & SCOPE OF SERVICE</div>
    <p>Provider grants Customer a non-exclusive, non-transferable global subscription license to access the NexusCRM Autonomous CRM Platform during the agreed Service Term for an Annual Recurring Value of <strong>{{annual_contract_value}}</strong>.</p>
  </div>

  <div class="section">
    <div class="section-title">3. SERVICE LEVEL COMMITMENT & UPTIME</div>
    <p>Provider guarantees 99.9% Production Cloud Uptime as outlined in the Service Level Commitment Schedule. Planned maintenance windows shall not exceed 4 hours per calendar month.</p>
  </div>

  <div class="section">
    <div class="section-title">4. DATA PROTECTION & PRIVACY</div>
    <p>Both parties agree to adhere to EU GDPR Article 28, California CCPA/CPRA, and maintain SOC 2 Type II data residency standards.</p>
  </div>

  <div class="signature-grid">
    <div class="sign-box">
      <p><strong>PROVIDER: NexusCRM Inc.</strong></p>
      <p>Authorized Signature: _______________________</p>
      <p>Name: VP Global Commercial Legal</p>
      <p>Date: {{effective_date}}</p>
    </div>
    <div class="sign-box">
      <p><strong>CUSTOMER: {{customer_name}}</strong></p>
      <p>Authorized Signature: _______________________</p>
      <p>Name: {{signatory_name}}</p>
      <p>Date: {{effective_date}}</p>
    </div>
  </div>
</body>
</html>
""",
    },
    {
        "name": "CPQ Executive Sales Proposal & Order Schedule",
        "document_type": DocumentType.PROPOSAL,
        "description": "Executive commercial quote schedule with multi-line item breakdown, pricing terms, and deliverables.",
        "supported_merge_tags": [
            "customer_name",
            "quote_number",
            "subtotal",
            "discount_total",
            "net_amount",
            "prepared_by",
        ],
        "html_template": """
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #1e293b; padding: 40px; }
    .hero { background: #0f172a; color: white; padding: 30px; border-radius: 12px; margin-bottom: 30px; }
    .hero h1 { margin: 0 0 10px 0; font-size: 24px; color: #38bdf8; }
    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
    th { background: #f1f5f9; padding: 10px; text-align: left; font-size: 12px; color: #475569; }
    td { padding: 12px 10px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
    .total-box { margin-top: 30px; text-align: right; font-size: 14px; }
  </style>
</head>
<body>
  <div class="hero">
    <h1>NexusCRM Commercial Order Schedule</h1>
    <p>Prepared for: <strong>{{customer_name}}</strong> | Quote Ref: {{quote_number}}</p>
  </div>

  <h3>Commercial Investment Summary</h3>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th>Term</th>
        <th>Net ARR</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>NexusCRM Enterprise Suite (50 Seat License Tier)</td>
        <td>12 Months</td>
        <td>{{subtotal}}</td>
      </tr>
      <tr>
        <td>Strategic Volume & Prepay Incentive</td>
        <td>-</td>
        <td style="color: #10b981;">-{{discount_total}}</td>
      </tr>
    </tbody>
  </table>

  <div class="total-box">
    <p>Total Net Investment: <strong style="font-size: 20px; color: #0284c7;">{{net_amount}}</strong></p>
  </div>
</body>
</html>
""",
    },
]
