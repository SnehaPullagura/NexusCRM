from typing import Any, Dict, List

STANDARD_CLAUSE_LIBRARY: List[Dict[str, Any]] = [
    {
        "id": "clause_sla_uptime_999",
        "category": "Service Level Agreement",
        "title": "99.9% Production High Availability SLA",
        "is_standard": True,
        "content": (
            "Provider guarantees a Monthly Uptime Percentage of at least 99.9% for the NexusCRM Production Cloud Environment. "
            "In the event of an SLA breach, Customer shall be eligible for Service Credits equal to 10% of the monthly fee for each "
            "1.0% drop below the target commitment."
        ),
    },
    {
        "id": "clause_data_protection_gdpr",
        "category": "Data Privacy & Compliance",
        "title": "GDPR Article 28 & SOC 2 Type II Compliance",
        "is_standard": True,
        "content": (
            "Provider agrees to process Customer Personal Data strictly in accordance with Customer's documented instructions, "
            "maintain SOC 2 Type II certification standards, encrypt all data at rest (AES-256) and in transit (TLS 1.3), and "
            "notify Customer within 24 hours of any verified security incident."
        ),
    },
    {
        "id": "clause_limitation_liability",
        "category": "Legal & Risk",
        "title": "Mutual Limitation of Liability (12-Month Cap)",
        "is_standard": True,
        "content": (
            "Except for gross negligence, willful misconduct, or breach of confidentiality obligations, each party's aggregate "
            "liability arising out of or related to this Agreement shall not exceed the total fees paid or payable by Customer in the "
            "twelve (12) months preceding the incident giving rise to liability."
        ),
    },
    {
        "id": "clause_intellectual_property",
        "category": "Intellectual Property",
        "title": "Customer Data Ownership & Software License",
        "is_standard": True,
        "content": (
            "Customer retains all right, title, and interest in and to Customer Data. Provider grants Customer a non-exclusive, "
            "worldwide, non-transferable subscription license to access and use the NexusCRM SaaS platform during the Term."
        ),
    },
    {
        "id": "clause_payment_terms_net30",
        "category": "Billing & Commercial",
        "title": "Net 30 Commercial Invoicing Terms",
        "is_standard": True,
        "content": (
            "All invoices issued pursuant to this Agreement are due and payable within thirty (30) days from invoice date. "
            "Late payments shall accrue interest at the rate of 1.5% per month or the maximum rate permitted by applicable law."
        ),
    },
]
