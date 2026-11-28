import type {
  AnalysisReport,
  Benchmark,
  BenchmarkQuery,
  ComparisonResult,
  RedFlag,
  MissingClause,
} from "./types";
import { FAIR_BASELINE } from "./categories";
import type { AnalyzeInput } from "./api";

/**
 * Demo fixtures. Used when the backend is unreachable or FORCE_MOCK=true,
 * so the UI is always demonstrable. Offsets (start/end) are computed against
 * DEMO_TEXT so in-document highlighting lines up exactly.
 */

export const DEMO_TEXT = `RENTAL / PAYING GUEST AGREEMENT

This Agreement is made at Bengaluru on 12/03/2026 between
Sri Raghavendra N. Kulkarni, S/o Narayan Kulkarni, residing at
#412, 3rd Cross, Koramangala 5th Block, Bengaluru 560095
(hereinafter called the "LANDLORD") of the ONE PART and
Ms. Ananya Sharma, D/o Rajesh Sharma, Aadhaar No. 4321 8765 9012,
mobile 9845012345, email ananya.sharma@example.com
(hereinafter called the "TENANT/PG OCCUPANT") of the OTHER PART.

CLAUSE 1 — PREMISES AND TERM
The Landlord hereby permits the Tenant to occupy Room No. 7 on the
second floor of the above property for a period of eleven (11) months
commencing from 01/04/2026.

CLAUSE 2 — RENT AND PAYMENT
The Tenant shall pay a monthly rent of Rs. 14,500/- (Rupees Fourteen
Thousand Five Hundred only) on or before the 5th day of every English
calendar month. A late payment penalty of Rs. 500 per day shall apply
for every day of delay beyond the due date.

CLAUSE 3 — SECURITY DEPOSIT
The Tenant shall pay an interest-free security deposit of Rs. 87,000/-
(equivalent to six months rent). The deposit shall be refunded at the
sole discretion of the Landlord after deducting all amounts the Landlord
considers payable, including wear-and-tear, painting charges and
cleaning charges of Rs. 5,000/-. No timeline for refund is specified.

CLAUSE 4 — LOCK-IN PERIOD
The Tenant is bound by a lock-in period of eleven (11) months. If the
Tenant vacates before the completion of the lock-in period, the entire
remaining rent for the lock-in period shall become immediately payable
by the Tenant, and the security deposit shall stand forfeited.

CLAUSE 5 — RENT ESCALATION
The rent shall automatically increase by fifteen percent (15%) on
completion of every eleven months, or at such higher rate as the
Landlord may decide at the time of renewal.

CLAUSE 6 — NOTICE PERIOD
The Tenant shall serve three (3) months written notice before vacating.
The Landlord may terminate this agreement by giving one (1) month notice
to the Tenant, or immediately in case the Landlord requires the premises
for personal use.

CLAUSE 7 — ENTRY AND INSPECTION
The Landlord or his authorised representative shall have the right to
enter the premises at any time, with or without notice, for inspection
or any other purpose. The Tenant shall not change the lock or install
any additional security device without written permission.

CLAUSE 8 — MAINTENANCE AND REPAIRS
All repairs, including structural repairs, plumbing, seepage, electrical
wiring and appliance repair, shall be the sole responsibility and cost
of the Tenant. The Landlord shall have no obligation to carry out any
repair during the tenancy.

CLAUSE 9 — CHARGES
In addition to rent, the Tenant shall pay monthly maintenance of
Rs. 2,500/-, electricity at Rs. 12 per unit, water charges Rs. 600/-,
wifi Rs. 800/-, and an exit cleaning fee of Rs. 3,500/- payable at the
time of vacating irrespective of the condition of the room.

CLAUSE 10 — TERMINATION AND EVICTION
The Landlord may evict the Tenant immediately without notice if the
Landlord is of the opinion that the Tenant's conduct is not satisfactory,
or if any relative of the Landlord objects to the Tenant's visitors or
lifestyle. The Tenant shall have no right to be heard before eviction.

CLAUSE 11 — RESTRICTIONS
Female visitors are not permitted after 8:00 PM. The Tenant shall not
cook non-vegetarian food in the premises. The Tenant shall vacate the
room daily between 10 AM and 4 PM for cleaning purposes.

CLAUSE 12 — DISPUTE AND JURISDICTION
Any dispute shall be resolved as per the Landlord's decision, which shall
be final and binding on the Tenant. Courts at Bengaluru shall have
jurisdiction.

IN WITNESS WHEREOF the parties have signed this Agreement on the date
first written above.

____________________                    ____________________
LANDLORD                                    TENANT
`;

const t = DEMO_TEXT;
function at(needle: string, offset = 0): [number, number] {
  const s = t.indexOf(needle, offset);
  return s === -1 ? [0, Math.min(60, t.length)] : [s, s + needle.length];
}

const CITE_MTA = {
  act: "Model Tenancy Act, 2021",
  section: "s.11(2)",
  quote:
    "The landlord shall not charge more than two months' rent as security deposit for residential premises.",
  source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
  relevance: 0.94,
};
const CITE_MTA_NOTICE = {
  act: "Model Tenancy Act, 2021",
  section: "s.12(3)",
  quote:
    "Either party shall give one month's notice before termination of tenancy, unless otherwise agreed in writing.",
  source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
  relevance: 0.91,
};
const CITE_KRA_REPAIR = {
  act: "Karnataka Rent Act, 1999",
  section: "s.22",
  quote:
    "The landlord shall keep the premises in good and tenantable repair, including structural repairs.",
  source_url: "https://karnataka.gov.in",
  relevance: 0.88,
};
const CITE_KRA_EVICTION = {
  act: "Karnataka Rent Act, 1999",
  section: "s.21",
  quote:
    "A landlord may seek eviction only on the grounds specified in this Act and through the prescribed authority.",
  source_url: "https://karnataka.gov.in",
  relevance: 0.9,
};
const CITE_KRA_DEPOSIT = {
  act: "Karnataka Rent Act, 1999",
  section: "s.10 (proviso)",
  quote:
    "Deposit shall be refunded after deducting amounts lawfully due, on delivery of vacant possession.",
  source_url: "https://karnataka.gov.in",
  relevance: 0.82,
};

export const DEMO_RED_FLAGS: RedFlag[] = [
  {
    id: "rf-deposit-1",
    category: "deposit",
    severity: "critical",
    title: "6-month deposit, refundable at landlord's 'sole discretion'",
    clause_text:
      "The Tenant shall pay an interest-free security deposit of Rs. 87,000/- (equivalent to six months rent). The deposit shall be refunded at the sole discretion of the Landlord after deducting all amounts the Landlord considers payable.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 3",
    explanation:
      "You are handing over ₹87,000 — six months of rent — and the agreement says the landlord decides whether you get any of it back, with deductions he alone defines. In practice this deposit is unrecoverable. Indian norms and the Model Tenancy Act cap residential deposits at 2 months; Karnataka practice is 5–10 months but a discretionary refund clause voids that protection.",
    impact_amount_inr: 58000,
    impact_note: "Realistic recoverable shortfall vs. a 2-month (₹29,000) deposit",
    legal_basis: [CITE_MTA, CITE_KRA_DEPOSIT],
    negotiation: {
      headline: "Cap the deposit at 2 months and fix a 30-day refund timeline.",
      message:
        "Namaste, thank you for sharing the agreement. Before signing I'd like to adjust Clause 3. The Model Tenancy Act caps residential security deposits at two months' rent, and I'm happy to pay ₹29,000 on that basis. I'd also like the refund timeline stated — within 30 days of handing over vacant possession, with deductions limited to actual unpaid rent or verified damage beyond normal wear and tear. Could you share a revised Clause 3?",
      counter_clause:
        "The Tenant shall pay an interest-free security deposit of Rs. 29,000/- (two months' rent). The Landlord shall refund the deposit within thirty (30) days of the Tenant delivering vacant possession, deducting only (i) unpaid rent and utility dues actually owed, and (ii) the documented cost of repair for damage beyond normal wear and tear. Normal wear and tear, painting and routine cleaning shall not be deducted.",
      tone: "formal",
      acceptance_likelihood: 0.62,
    },
  },
  {
    id: "rf-lockin-1",
    category: "lockin",
    severity: "critical",
    title: "11-month lock-in — leave early and you owe the whole balance",
    clause_text:
      "The Tenant is bound by a lock-in period of eleven (11) months. If the Tenant vacates before the completion of the lock-in period, the entire remaining rent for the lock-in period shall become immediately payable by the Tenant, and the security deposit shall stand forfeited.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 4",
    explanation:
      "This is the most dangerous clause in the document. Leave in month 4 for any reason — job change, health, unsafe living conditions — and you instantly owe 7 more months of rent (₹1,01,500) on top of losing your ₹87,000 deposit. A penalty clause of this size is generally unenforceable as a penalty under s.74 of the Indian Contract Act, but you'd still have to fight for that.",
    impact_amount_inr: 101500,
    impact_note: "Worst-case early-exit liability if you leave after month 4",
    legal_basis: [
      {
        act: "Indian Contract Act, 1872",
        section: "s.74",
        quote:
          "Where a contract contains a stipulation by way of penalty, the court may award only reasonable compensation not exceeding the penalty stipulated.",
        source_url: "https://www.indiacode.nic.in",
        relevance: 0.86,
      },
    ],
    negotiation: {
      headline: "Replace the lock-in with a 1-month notice and pro-rata exit.",
      message:
        "Clause 4 asks me to pay the entire remaining lock-in rent plus forfeit the deposit if I leave early — that's over ₹1.8 lakh of exposure in a worst case, which I can't take on as a student/young professional. I'd like to remove the lock-in entirely and replace it with a one-month notice period on both sides. If a lock-in is essential for you, I can accept three months with exit settled on a pro-rata basis against the deposit only.",
      counter_clause:
        "There shall be no lock-in period. Either party may terminate this agreement by giving one (1) month's written notice. Where the Tenant gives notice, rent shall be payable up to the date of vacant possession only, and the security deposit shall be refunded as per Clause 3.",
      tone: "firm",
      acceptance_likelihood: 0.55,
    },
  },
  {
    id: "rf-escalation-1",
    category: "escalation",
    severity: "high",
    title: "15% auto-escalation, and landlord can go higher",
    clause_text:
      "The rent shall automatically increase by fifteen percent (15%) on completion of every eleven months, or at such higher rate as the Landlord may decide at the time of renewal.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 5",
    explanation:
      "Your ₹14,500 becomes ₹16,675 in year two and ₹19,176 in year three — a 32% rise in 22 months. Worse, the phrase 'or at such higher rate as the Landlord may decide' makes the cap meaningless: it's an open-ended unilateral price increase. Market norm in Bengaluru is 5–10% once, at the 11-month renewal.",
    impact_amount_inr: 2175,
    impact_note: "Extra rent per month in year two (₹26,100 per year)",
    legal_basis: [
      {
        act: "Model Tenancy Act, 2021",
        section: "s.9(3)",
        quote:
          "Revision of rent shall be as agreed between the landlord and tenant; absent agreement, the Rent Authority may determine a fair revision.",
        source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
        relevance: 0.79,
      },
    ],
    negotiation: {
      headline: "Cap escalation at 5% once, at the 11-month renewal.",
      message:
        "Could we cap Clause 5? 15% plus an open-ended 'higher rate the Landlord may decide' means I can't budget beyond this year. A 5% increase at the eleven-month renewal is the norm in Koramangala and I'm comfortable signing that. I'd just like the ceiling written in so neither of us is surprised later.",
      counter_clause:
        "The rent shall remain fixed for the first eleven (11) months. On renewal, rent may be increased by a maximum of five percent (5%) of the then-prevailing rent. No other increase shall apply during the term, and any increase shall require the Landlord's one (1) month written notice.",
      tone: "friendly",
      acceptance_likelihood: 0.74,
    },
  },
  {
    id: "rf-notice-1",
    category: "notice_asymmetry",
    severity: "high",
    title: "You give 3 months' notice; the landlord gives 1 month",
    clause_text:
      "The Tenant shall serve three (3) months written notice before vacating. The Landlord may terminate this agreement by giving one (1) month notice to the Tenant, or immediately in case the Landlord requires the premises for personal use.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 6",
    explanation:
      "Classic asymmetry. The landlord can end your home with 30 days' notice — or instantly, if he 'needs it personally' — while you must plan 90 days ahead or forfeit rent. You carry all the flexibility risk. Symmetric 1-month notice is the fair standard.",
    impact_amount_inr: 43500,
    impact_note: "Up to 3 months' rent (₹43,500) locked if you must move quickly",
    legal_basis: [CITE_MTA_NOTICE],
    negotiation: {
      headline: "Ask to change the notice period to 1 month for both parties.",
      message:
        "Clause 6 gives you one month's notice but asks me for three. I'd like to make this symmetric — one month's written notice from either side. That's the standard under the Model Tenancy Act and it protects us both: you get a month to find a new occupant, I get a month to relocate if circumstances change.",
      counter_clause:
        "Either party may terminate this agreement by giving one (1) month's written notice to the other. The Landlord shall not terminate on grounds of personal requirement during the subsisting term without giving the Tenant not less than two (2) months' notice and refunding the full security deposit within fifteen (15) days.",
      tone: "friendly",
      acceptance_likelihood: 0.81,
    },
  },
  {
    id: "rf-entry-1",
    category: "entry_rights",
    severity: "critical",
    title: "Landlord may enter at any time, with or without notice",
    clause_text:
      "The Landlord or his authorised representative shall have the right to enter the premises at any time, with or without notice, for inspection or any other purpose. The Tenant shall not change the lock or install any additional security device without written permission.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 7",
    explanation:
      "'At any time, with or without notice, for any other purpose' removes your right to quiet enjoyment and, for a woman living alone, is a genuine safety issue. Combined with the lock restriction, you cannot even secure the room. This clause should never be signed as written.",
    impact_amount_inr: undefined,
    impact_note: "Non-monetary — privacy and personal safety",
    legal_basis: [
      {
        act: "Model Tenancy Act, 2021",
        section: "s.14(2)",
        quote:
          "The landlord or his authorised representative may enter the premises only after giving reasonable notice, or in an emergency.",
        source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
        relevance: 0.93,
      },
    ],
    negotiation: {
      headline: "Require 24-hour written notice and daytime-only entry.",
      message:
        "This one is important to me. Clause 7 allows entry at any time without notice and stops me from changing the lock. As a woman staying alone I can't sign that. I'm happy for you to inspect the room with 24 hours' notice in writing, between 10 AM and 6 PM, and immediately in a genuine emergency like fire or water leakage. I'd also like to install a lock of my own and hand you a spare.",
      counter_clause:
        "The Landlord or his authorised representative may enter the premises only after twenty-four (24) hours' written notice (WhatsApp or email acceptable), between 10:00 and 18:00 hours, and in the presence of the Tenant. Entry without notice is permitted only in a genuine emergency involving risk to life or property. The Tenant may install an additional lock and shall provide the Landlord a sealed spare key.",
      tone: "firm",
      acceptance_likelihood: 0.69,
    },
  },
  {
    id: "rf-maint-1",
    category: "maintenance",
    severity: "high",
    title: "You pay for structural repairs, plumbing and wiring",
    clause_text:
      "All repairs, including structural repairs, plumbing, seepage, electrical wiring and appliance repair, shall be the sole responsibility and cost of the Tenant. The Landlord shall have no obligation to carry out any repair during the tenancy.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 8",
    explanation:
      "Structural repairs, seepage and electrical wiring are the landlord's legal responsibility — you'd be funding capital repairs on a building you don't own. Only consumables and tenant-caused damage should be yours. 'Landlord shall have no obligation' is a direct contradiction of s.22 of the Karnataka Rent Act.",
    impact_amount_inr: 15000,
    impact_note: "Typical out-of-pocket for one seepage/wiring repair season",
    legal_basis: [CITE_KRA_REPAIR],
    negotiation: {
      headline: "Split repairs: landlord owns structural, tenant owns consumables.",
      message:
        "Clause 8 puts structural repairs, plumbing, seepage and wiring on me. Under the Karnataka Rent Act those are the landlord's responsibility, and practically I shouldn't be funding repairs to a building I don't own. I'll gladly cover consumables — bulbs, tap washers, fuses — and any damage I cause. Could we split it that way, with a seven-day cure period for structural issues?",
      counter_clause:
        "The Landlord shall be responsible for all structural repairs, plumbing, seepage, electrical wiring and repair of landlord-provided appliances, and shall commence such repairs within seven (7) days of written notice. The Tenant shall bear the cost of consumables (bulbs, tubes, tap washers, fuses) and of damage caused by the Tenant's own negligence.",
      tone: "friendly",
      acceptance_likelihood: 0.77,
    },
  },
  {
    id: "rf-evict-1",
    category: "eviction",
    severity: "critical",
    title: "Instant eviction on the landlord's 'opinion', no right to be heard",
    clause_text:
      "The Landlord may evict the Tenant immediately without notice if the Landlord is of the opinion that the Tenant's conduct is not satisfactory, or if any relative of the Landlord objects to the Tenant's visitors or lifestyle. The Tenant shall have no right to be heard before eviction.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 10",
    explanation:
      "The trigger is subjective ('in the Landlord's opinion'), extends to the opinions of his relatives, and explicitly removes your right to be heard. Eviction in India must follow the grounds and process under the state rent act or the Rent Authority under the Model Tenancy Act. As written, you can be put on the street overnight.",
    impact_amount_inr: undefined,
    impact_note: "Loss of home without due process — plus forfeited deposit",
    legal_basis: [CITE_KRA_EVICTION, CITE_MTA_NOTICE],
    negotiation: {
      headline: "Replace subjective eviction with defined grounds and due process.",
      message:
        "Clause 10 allows immediate eviction if you or a relative are 'of the opinion' my conduct is unsatisfactory, and says I have no right to be heard. That's not something I can sign. I'd like defined grounds instead — non-payment of rent beyond 15 days, illegal activity, or proven damage to the property — each with written notice, a reasonable cure period and a chance to respond. I'm a quiet tenant and I expect this never to come up.",
      counter_clause:
        "The Landlord may terminate this agreement only on the following grounds: (i) rent unpaid for more than fifteen (15) days after written notice; (ii) use of the premises for illegal activity; (iii) material damage to the premises caused by the Tenant; or (iv) breach of a material term not remedied within fifteen (15) days of written notice. In each case the Tenant shall be given written notice stating the grounds and a reasonable opportunity to respond, and eviction shall be effected only through the competent Rent Authority where applicable.",
      tone: "firm",
      acceptance_likelihood: 0.58,
    },
  },
  {
    id: "rf-hidden-1",
    category: "hidden_charges",
    severity: "high",
    title: "₹12/unit electricity (actual tariff ~₹7.50) + fixed exit cleaning fee",
    clause_text:
      "In addition to rent, the Tenant shall pay monthly maintenance of Rs. 2,500/-, electricity at Rs. 12 per unit, water charges Rs. 600/-, wifi Rs. 800/-, and an exit cleaning fee of Rs. 3,500/- payable at the time of vacating irrespective of the condition of the room.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 9",
    explanation:
      "Your true monthly cost is ₹20,900, not the advertised ₹14,500 — 44% higher. Electricity at ₹12/unit is roughly a 60% markup over BESCOM's slab tariff (~₹7.50 for domestic). The ₹3,500 exit cleaning fee is payable 'irrespective of the condition of the room', i.e. a guaranteed deduction with no service attached. Maintenance of ₹2,500 on a single PG room is also high — society maintenance for a room is typically ₹800–1,500.",
    impact_amount_inr: 6400,
    impact_note: "Extra per month over advertised rent; ₹76,800 over 12 months",
    legal_basis: [
      {
        act: "Karnataka Electricity Regulatory Commission",
        section: "Domestic LT-2(a) tariff order 2025-26",
        quote:
          "Domestic supply is charged on a slab basis; the effective rate for typical household consumption is approximately Rs. 7.00–8.00 per unit.",
        source_url: "https://kerc.karnataka.gov.in",
        relevance: 0.74,
      },
      {
        act: "Consumer Protection Act, 2019",
        section: "s.2(28) — unfair trade practice",
        quote:
          "A practice of charging a price in excess of the price displayed or of the notified tariff constitutes an unfair trade practice.",
        source_url: "https://consumeraffairs.nic.in",
        relevance: 0.68,
      },
    ],
    negotiation: {
      headline: "Electricity at actual BESCOM tariff; drop the fixed exit cleaning fee.",
      message:
        "Two things in Clause 9. First, ₹12 per unit is well above the BESCOM domestic tariff of around ₹7.50 — I'd like to be billed at actual tariff as per the society meter, with a copy of the bill each month. Second, the ₹3,500 exit cleaning fee applies regardless of the room's condition, which makes it a flat deduction rather than a service. I'm fine paying actual cleaning costs against a receipt if the room needs it. Could we also break down what the ₹2,500 maintenance covers?",
      counter_clause:
        "Electricity shall be charged at the actual tariff levied by BESCOM as per the sub-meter reading, and the Landlord shall share the corresponding bill each month. Water, wifi and maintenance shall be as itemised in Annexure A (maintenance Rs. 1,200/- covering common area upkeep, housekeeping twice weekly and water). No exit cleaning fee shall apply where the premises are handed over in a reasonably clean condition; where professional cleaning is genuinely required, the Tenant shall pay the actual cost against a receipt, capped at Rs. 1,500/-.",
      tone: "friendly",
      acceptance_likelihood: 0.66,
    },
  },
  {
    id: "rf-dispute-1",
    category: "eviction",
    severity: "medium",
    title: "Disputes settled by the landlord's own 'final and binding' decision",
    clause_text:
      "Any dispute shall be resolved as per the Landlord's decision, which shall be final and binding on the Tenant.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 12",
    explanation:
      "This makes the landlord the judge in his own case and attempts to strip you of access to the Rent Authority and courts. Such ouster clauses are void, but they're a strong signal of how disputes will actually be handled.",
    impact_amount_inr: undefined,
    impact_note: "Removes your statutory remedy",
    legal_basis: [
      {
        act: "Model Tenancy Act, 2021",
        section: "s.37 — Rent Authority",
        quote:
          "The Rent Authority shall hear and decide disputes between landlord and tenant arising under this Act.",
        source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
        relevance: 0.8,
      },
    ],
    negotiation: {
      headline: "Route disputes to the Rent Authority instead of the landlord.",
      message:
        "Clause 12 says any dispute is settled by your decision, final and binding. I'd like that replaced with a neutral route — first an amicable discussion within 15 days, failing which the matter goes to the Rent Authority or courts at Bengaluru as applicable. That's the statutory position anyway, and it's fairer for both of us.",
      counter_clause:
        "Any dispute arising under this Agreement shall first be attempted to be resolved amicably within fifteen (15) days of written notice by either party. Failing resolution, the dispute shall be referred to the Rent Authority / Rent Court having jurisdiction, or to the courts at Bengaluru.",
      tone: "formal",
      acceptance_likelihood: 0.7,
    },
  },
  {
    id: "rf-restrict-1",
    category: "hidden_charges",
    severity: "medium",
    title: "Daily forced vacancy 10 AM–4 PM and visitor/lifestyle controls",
    clause_text:
      "Female visitors are not permitted after 8:00 PM. The Tenant shall not cook non-vegetarian food in the premises. The Tenant shall vacate the room daily between 10 AM and 4 PM for cleaning purposes.",
    start: 0, end: 0, page: 1,
    clause_no: "Clause 11",
    explanation:
      "Requiring you to leave your own room for six hours every day means you are renting a bed that isn't yours to occupy — and it compounds the entry-rights problem in Clause 7. Gender-specific visitor rules and food restrictions are discriminatory and, if you work or study from home, unworkable.",
    impact_amount_inr: undefined,
    impact_note: "Loss of use of the room for 6 hours daily; discriminatory terms",
    legal_basis: [
      {
        act: "Constitution of India",
        section: "Art. 15 / Art. 21",
        quote:
          "Prohibition of discrimination on grounds of religion, race, caste, sex or place of birth; protection of life and personal liberty.",
        source_url: "https://legislative.gov.in",
        relevance: 0.63,
      },
    ],
    negotiation: {
      headline: "Remove the daily vacancy window and gender-specific visitor rules.",
      message:
        "Clause 11 asks me to vacate the room every day from 10 AM to 4 PM for cleaning, and restricts female visitors after 8 PM. I work/study from home some days, so a six-hour daily vacancy isn't workable — cleaning twice a week at a fixed slot suits both of us. I'd also like the visitor rule to be gender-neutral with a general 10 PM quiet-hours limit.",
      counter_clause:
        "Housekeeping shall be provided twice weekly at a mutually agreed slot, for which the Tenant shall make the room accessible. The Tenant shall observe quiet hours after 22:00. Overnight guests shall be permitted with prior intimation to the Landlord. No restriction shall apply on the basis of the gender of the Tenant's visitors, nor on the Tenant's lawful food choices.",
      tone: "firm",
      acceptance_likelihood: 0.52,
    },
  },
];

const OFFSETS: Record<string, [number, number]> = {
  "rf-deposit-1": at(
    "The Tenant shall pay an interest-free security deposit of Rs. 87,000/-"
  ) as [number, number],
  "rf-lockin-1": at(
    "The Tenant is bound by a lock-in period of eleven (11) months."
  ) as [number, number],
  "rf-escalation-1": at(
    "The rent shall automatically increase by fifteen percent (15%)"
  ) as [number, number],
  "rf-notice-1": at(
    "The Tenant shall serve three (3) months written notice before vacating."
  ) as [number, number],
  "rf-entry-1": at(
    "The Landlord or his authorised representative shall have the right to"
  ) as [number, number],
  "rf-maint-1": at(
    "All repairs, including structural repairs, plumbing, seepage, electrical"
  ) as [number, number],
  "rf-evict-1": at(
    "The Landlord may evict the Tenant immediately without notice if the"
  ) as [number, number],
  "rf-hidden-1": at(
    "In addition to rent, the Tenant shall pay monthly maintenance of"
  ) as [number, number],
  "rf-dispute-1": at(
    "Any dispute shall be resolved as per the Landlord's decision"
  ) as [number, number],
  "rf-restrict-1": at(
    "Female visitors are not permitted after 8:00 PM."
  ) as [number, number],
};

const PAGE_OF: Record<string, number> = {
  "rf-deposit-1": 1,
  "rf-lockin-1": 1,
  "rf-escalation-1": 1,
  "rf-notice-1": 1,
  "rf-entry-1": 2,
  "rf-maint-1": 2,
  "rf-evict-1": 2,
  "rf-hidden-1": 1,
  "rf-dispute-1": 2,
  "rf-restrict-1": 2,
};

// Extend each offset to cover the full clause paragraph for a nicer highlight.
for (const id of Object.keys(OFFSETS)) {
  const [s] = OFFSETS[id];
  let e = DEMO_TEXT.indexOf("\n\n", s);
  if (e === -1) e = DEMO_TEXT.length;
  OFFSETS[id] = [s, e];
}
// Re-derive spans now that OFFSETS is complete.
for (const f of DEMO_RED_FLAGS) {
  const [s, e] = OFFSETS[f.id];
  f.start = s;
  f.end = e;
  f.page = PAGE_OF[f.id];
  f.clause_text = DEMO_TEXT.slice(s, e).trim();
}

export const DEMO_MISSING: MissingClause[] = [
  {
    id: "mc-refund-timeline",
    clause: "Deposit refund timeline",
    why_it_matters:
      "The agreement never says WHEN the deposit comes back. Without a stated timeline there's nothing to enforce — the landlord can simply not pay and you must litigate.",
    severity: "critical",
    suggested_text:
      "The Landlord shall refund the security deposit within thirty (30) days of the Tenant delivering vacant possession, together with a written, itemised statement of any deduction and the supporting invoice or receipt.",
    legal_basis: [CITE_KRA_DEPOSIT, CITE_MTA],
  },
  {
    id: "mc-itemised-deductions",
    clause: "Itemised deduction list",
    why_it_matters:
      "'All amounts the Landlord considers payable' is not a deduction standard. A closed list — unpaid rent, verified damage beyond wear and tear — is what protects the deposit.",
    severity: "high",
    suggested_text:
      "Deductions from the security deposit shall be limited to: (i) unpaid rent; (ii) unpaid utility dues as per actual bills; and (iii) the documented cost of repairing damage beyond normal wear and tear. Normal wear and tear, painting, and routine cleaning shall not be deducted.",
  },
  {
    id: "mc-rent-receipt",
    clause: "Rent receipt & payment mode",
    why_it_matters:
      "No receipt obligation, no bank/UPI account named. Cash payments without receipts are impossible to prove in a dispute or for HRA claims.",
    severity: "high",
    suggested_text:
      "Rent shall be paid by bank transfer or UPI to the account specified in Annexure B. The Landlord shall issue a written or digital receipt within three (3) days of each payment, suitable for HRA purposes.",
  },
  {
    id: "mc-quiet-enjoyment",
    clause: "Right to quiet enjoyment",
    why_it_matters:
      "Absent entirely. This is the tenant's core protection against interference, and its absence is what makes Clauses 7 and 11 enforceable-looking.",
    severity: "critical",
    suggested_text:
      "The Tenant shall have quiet and peaceful enjoyment of the premises without interference from the Landlord, save for entry permitted under the notice provisions of this Agreement.",
  },
  {
    id: "mc-force-majeure",
    clause: "Force majeure / uninhabitability",
    why_it_matters:
      "Nothing covers flood, fire, structural failure or a pandemic lockdown. Without it you keep paying rent for a room you physically cannot use.",
    severity: "medium",
    suggested_text:
      "Where the premises become uninhabitable through no fault of the Tenant (fire, flood, structural failure, civil disruption or government order), rent shall abate from the date the premises become unusable until they are restored, and the Tenant may terminate without penalty if restoration exceeds thirty (30) days.",
  },
  {
    id: "mc-inventory",
    clause: "Move-in inventory & condition report",
    why_it_matters:
      "No dated inventory of furniture, fittings and their condition. This is the single most common reason PG deposits are disputed at move-out.",
    severity: "high",
    suggested_text:
      "Annexure C shall record, with photographs dated at move-in, all furniture, appliances and fittings provided, their working condition and existing damage. Move-out deductions shall be assessed against this Annexure only.",
    legal_basis: [CITE_MTA],
  },
  {
    id: "mc-privacy-data",
    clause: "Tenant data protection",
    why_it_matters:
      "The landlord collects Aadhaar, PAN and photos but the agreement imposes no duty on him about storing, sharing or deleting them.",
    severity: "medium",
    suggested_text:
      "The Landlord shall collect identity documents solely for verification, shall store them encrypted, shall not share them with third parties except as required by law, and shall delete them within ninety (90) days of the end of the tenancy.",
    legal_basis: [
      {
        act: "Digital Personal Data Protection Act, 2023",
        section: "s.5 & s.8",
        quote:
          "A Data Fiduciary shall collect personal data only for a lawful purpose, and shall erase it when the specified purpose has been served.",
        source_url: "https://meity.gov.in",
        relevance: 0.85,
      },
    ],
  },
  {
    id: "mc-rent-authority",
    clause: "Rent Authority / grievance forum",
    why_it_matters:
      "No forum named, and Clause 12 actively ousts one. Under the Model Tenancy Act the Rent Authority is the designated first forum.",
    severity: "medium",
    suggested_text:
      "Disputes not resolved amicably within fifteen (15) days shall be referred to the Rent Authority / Rent Court having jurisdiction over the premises.",
    legal_basis: [
      {
        act: "Model Tenancy Act, 2021",
        section: "s.37",
        quote: "The Rent Authority shall hear and decide disputes arising under this Act.",
        source_url: "https://www.mohua.gov.in/en/model-tenancy-act/",
        relevance: 0.8,
      },
    ],
  },
];

/**
 * Demo profiles. Each sample report on the dashboard is a genuinely different
 * document — a subset of the full fixture — so the list score and the report
 * score always agree (both derive from buildDemoReport).
 */
export const DEMO_PROFILES: Record<
  string,
  { filename: string; state: string; locality: string; excludeFlags: string[]; excludeMissing: string[]; blurb: string }
> = {
  "demo-koramangala": {
    filename: "PG_Agreement_Koramangala.pdf",
    state: "Karnataka",
    locality: "Koramangala 5th Block, Bengaluru",
    excludeFlags: [],
    excludeMissing: [],
    blurb:
      "This PG agreement is heavily landlord-favourable and should not be signed as drafted. Ten of twelve clauses shift risk onto the tenant: a 6-month deposit refundable at the landlord's sole discretion, an 11-month lock-in that makes early exit cost ₹1.88 lakh, 15%+ open-ended escalation, a 3-month notice obligation on the tenant against 1 month for the landlord, unrestricted entry without notice, structural repairs pushed onto the tenant, subjective instant eviction with no right to be heard, and advertised rent of ₹14,500 that actually costs ₹20,900 per month once charges are counted. Eight standard tenant protections — most importantly a deposit refund timeline and an itemised deduction list — are absent. Nearly every finding contradicts the Model Tenancy Act, 2021 or the Karnataka Rent Act, 1999, so several clauses are likely unenforceable; but you would have to fight to establish that, and the practical advice is to renegotiate the four critical clauses before signing or walk away.",
  },
  "demo-indiranagar": {
    filename: "PG_Agreement_Indiranagar_12thMain.pdf",
    state: "Karnataka",
    locality: "Indiranagar 12th Main, Bengaluru",
    excludeFlags: ["rf-deposit-1", "rf-lockin-1", "rf-entry-1", "rf-evict-1", "rf-hidden-1", "rf-restrict-1"],
    excludeMissing: ["mc-refund-timeline", "mc-itemised-deductions", "mc-quiet-enjoyment", "mc-rent-receipt", "mc-inventory", "mc-rent-authority"],
    blurb:
      "A broadly reasonable PG agreement with a 3-month deposit, a stated 30-day refund timeline and 6-month lock-in. Three terms still need tightening: the notice period is asymmetric (3 months for the tenant against 1 for the landlord), structural repairs are pushed onto the tenant, and escalation of 15% is well above the local norm of 5%. Rent of ₹16,800 is above the Koramangala median but in line with Indiranagar. Fix the notice asymmetry and cap escalation and this becomes a fair agreement.",
  },
  "demo-pune": {
    filename: "Leave_and_License_Kothrud.pdf",
    state: "Maharashtra",
    locality: "Kothrud, Pune",
    excludeFlags: ["rf-escalation-1", "rf-entry-1", "rf-evict-1", "rf-restrict-1"],
    excludeMissing: ["mc-quiet-enjoyment", "mc-force-majeure", "mc-privacy-data", "mc-rent-authority", "mc-itemised-deductions"],
    blurb:
      "A Maharashtra leave-and-licence deed that reads better than a typical PG agreement but still carries two critical defects: a 6-month deposit with no refund timeline anywhere in the document, and an 11-month lock-in with full forfeiture on early exit. Under the Maharashtra Rent Control Act, 1999 a leave-and-licence is not a device for evading tenant protections, so the deposit and lock-in terms are the ones to renegotiate before signing.",
  },
};

export function buildDemoReport(id: string, input?: AnalyzeInput): AnalysisReport {
  const profile = DEMO_PROFILES[id] ?? DEMO_PROFILES["demo-koramangala"];
  const state = input?.state ?? profile.state;
  const kind = (input?.documentKind as AnalysisReport["document_kind"]) ?? "pg_agreement";
  const language = (input?.language as AnalysisReport["language"]) ?? "mixed";
  const filename = input?.files?.[0]?.name ?? profile.filename;

  const flagsAll = DEMO_RED_FLAGS.filter((f) => !profile.excludeFlags.includes(f.id));
  const missingAll = DEMO_MISSING.filter((m) => !profile.excludeMissing.includes(m.id));

  // PII already replaced, exactly as the privacy layer would hand it over.
  const redacted_text = DEMO_TEXT
    .replace(/Sri Raghavendra N\. Kulkarni/g, "[NAME_1]")
    .replace(/Narayan Kulkarni/g, "[NAME_2]")
    .replace(/Ms\. Ananya Sharma/g, "[NAME_3]")
    .replace(/Rajesh Sharma/g, "[NAME_4]")
    .replace(/4321 8765 9012/g, "[AADHAAR_REDACTED]")
    .replace(/9845012345/g, "[PHONE_REDACTED]")
    .replace(/ananya\.sharma@example\.com/g, "[EMAIL_REDACTED]");

  const flags = input ? adjustForInput(flagsAll, input) : flagsAll;
  const risk_score = computeScore(flags, missingAll);

  return {
    id,
    created_at: new Date().toISOString(),
    document_kind: kind,
    language,
    state,
    locality: input?.locality ?? profile.locality,
    filename,
    page_count: 2,
    pages: [
      {
        page: 1,
        text: DEMO_TEXT.slice(0, DEMO_TEXT.indexOf("CLAUSE 7")),
        confidence: 0.974,
        language_detected: language,
      },
      {
        page: 2,
        text: DEMO_TEXT.slice(DEMO_TEXT.indexOf("CLAUSE 7")),
        confidence: 0.961,
        language_detected: language,
      },
    ],
    redacted_text,
    redactions: [
      { kind: "name", original_span: [121, 148], replacement: "[NAME_1]" },
      { kind: "name", original_span: [155, 171], replacement: "[NAME_2]" },
      { kind: "name", original_span: [412, 429], replacement: "[NAME_3]" },
      { kind: "name", original_span: [435, 448], replacement: "[NAME_4]" },
      { kind: "aadhaar", original_span: [458, 472], replacement: "[AADHAAR_REDACTED]" },
      { kind: "phone", original_span: [482, 492], replacement: "[PHONE_REDACTED]" },
      { kind: "email", original_span: [500, 526], replacement: "[EMAIL_REDACTED]" },
    ],
    risk_score,
    risk_band: risk_score >= 75 ? "safe" : risk_score >= 55 ? "caution" : risk_score >= 35 ? "risky" : "dangerous",
    score_breakdown: buildBreakdown(flags, missingAll),
    summary: profile.blurb,
    summary_simple:
      "This agreement is risky. Do not sign it as it is.\n\nHere's the short version:\n\n1. You'd pay ₹87,000 as deposit (6 months of rent). Normal is 2 months. And the paper says the landlord decides if you get it back — so you probably won't.\n2. You're locked in for 11 months. If you leave early — even for a genuine reason — you owe all the remaining rent AND lose the deposit. That's about ₹1.88 lakh.\n3. Rent goes up 15% every 11 months, and he can raise it even more if he wants.\n4. You have to give 3 months' notice to leave. He only has to give you 1 month.\n5. He can enter your room any time, without telling you. That's a safety problem.\n6. You have to pay for building repairs, plumbing and wiring — that's his job, not yours.\n7. He can throw you out instantly if he just doesn't like your 'conduct'. No warning, no chance to explain.\n8. They say rent is ₹14,500. With all the extra charges you'll really pay ₹20,900 every month.\n\nEight important protections that should be in this paper are completely missing — most importantly, there is no date written anywhere for when you get your deposit back.\n\nWhat to do: show this to your parents, ask for the 4 critical clauses to be changed (deposit, lock-in, entry, eviction), and if the landlord refuses, keep looking. There are better PGs.",
    red_flags: flags,
    missing_clauses: missingAll,
    key_terms: [
      { label: "Monthly rent (stated)", value: "₹14,500", raw: "Rs. 14,500/-", status: "ok" },
      { label: "True monthly cost", value: "₹20,900", raw: "rent + maintenance + electricity + water + wifi", status: "bad" },
      { label: "Security deposit", value: "₹87,000 (6 months)", status: "bad" },
      { label: "Deposit refund", value: "No timeline stated", status: "bad" },
      { label: "Lock-in", value: "11 months", status: "bad" },
      { label: "Early exit penalty", value: "Full remaining rent + deposit forfeit", status: "bad" },
      { label: "Escalation", value: "15% / 11 months (uncapped)", status: "bad" },
      { label: "Tenant notice", value: "3 months", status: "warn" },
      { label: "Landlord notice", value: "1 month (or immediate)", status: "bad" },
      { label: "Term", value: "11 months from 01/04/2026", status: "ok" },
      { label: "Maintenance", value: "₹2,500 / month", status: "warn" },
      { label: "Electricity", value: "₹12 / unit (BESCOM ≈ ₹7.50)", status: "bad" },
      { label: "Exit cleaning fee", value: "₹3,500 (unconditional)", status: "bad" },
      { label: "Late payment penalty", value: "₹500 / day", status: "warn" },
      { label: "Dispute forum", value: "Landlord's decision — final", status: "bad" },
    ],
    benchmark: {
      locality: "Koramangala 5th Block",
      city: "Bengaluru",
      property_type: "PG Single (AC, attached bath)",
      monthly_rent_inr: 15200,
      deposit_months: 3,
      deposit_inr: 45600,
      maintenance_inr: 1200,
      source: "RentGuard locality index (aggregated listings, Bengaluru)",
      sample_size: 412,
      as_of: "2026-10-01",
    },
    benchmark_verdict: {
      rent: "fair",
      deposit: "above",
      note:
        "Stated rent of ₹14,500 is right at the Koramangala 5th Block median (₹15,200) — but the deposit is ₹87,000 against a locality norm of ~₹45,600, and true monthly cost of ₹20,900 sits ~37% above the all-in local median of ₹15,200 + ₹1,200.",
    },
    landlord_questions: [
      "Can you show the last BESCOM bill? I'd like electricity billed at actual tariff, not ₹12 per unit.",
      "When exactly does the security deposit come back — can we write '30 days from vacant possession' into the agreement?",
      "What does the ₹2,500 maintenance cover, and can I see the society maintenance bill?",
      "Why is the lock-in 11 months? I'd like 1-month notice on both sides instead.",
      "Can I get the room's lock changed and hold my own key? I'm staying alone.",
      "If there's seepage or a wiring fault, who pays — and how fast is it fixed?",
      "Can we do a dated photo inventory of the furniture at move-in, signed by both of us?",
      "Is the ₹3,500 exit cleaning fee charged even if I leave the room spotless?",
      "Will you give a written rent receipt every month for my HRA claim?",
      "What happens to my rent if the building is unusable — flood, fire, or a government order?",
      "Do I need to vacate the room daily from 10 AM to 4 PM? I sometimes study from home.",
      "If we disagree about something later, can we take it to the Rent Authority instead of it being your final decision?",
    ],
    privacy: {
      redacted_before_llm: true,
      pii_found: 7,
      encrypted_at_rest: true,
      auto_delete_after_days: Number(process.env.NEXT_PUBLIC_AUTO_DELETE_DAYS ?? 7),
      delete_at: new Date(Date.now() + 7 * 864e5).toISOString(),
    },
    is_mock: true,
  };
}

/** Re-scales demo numbers if the user typed their own rent/locality. */
function adjustForInput(flags: RedFlag[], input: AnalyzeInput): RedFlag[] {
  const rent = input.monthlyRent;
  if (!rent) return flags;
  return flags.map((f) => {
    const next = { ...f };
    if (f.id === "rf-deposit-1") {
      next.impact_amount_inr = Math.max(0, rent * 6 - rent * 2);
      next.impact_note = `Realistic recoverable shortfall vs. a 2-month (₹${(rent * 2).toLocaleString("en-IN")}) deposit`;
    }
    if (f.id === "rf-lockin-1") next.impact_amount_inr = Math.round(rent * 7);
    if (f.id === "rf-escalation-1") next.impact_amount_inr = Math.round(rent * 0.15);
    if (f.id === "rf-notice-1") next.impact_amount_inr = Math.round(rent * 3);
    if (f.id === "rf-hidden-1") next.impact_amount_inr = Math.round(rent * 0.44);
    return next;
  });
}

/**
 * Risk score model.
 *
 * Each finding carries a severity weight; missing protections carry a smaller
 * one (absence is serious but usually fixable with a single inserted clause).
 * The raw penalty is then pushed through a saturating curve rather than
 * subtracted directly:
 *
 *     score = round(100 * K / (K + penalty))
 *
 * Straight subtraction collapses to the floor on any genuinely bad agreement
 * (a 10-flag PG deal produced penalty ≈ 210 → score clamped to 3), which loses
 * all discrimination between "bad" and "catastrophic". The curve gives
 * diminishing marginal impact per extra finding while staying monotonic, so a
 * clean agreement scores 100 and scores remain comparable across documents.
 *
 * K is a calibration constant, tuned on the demo corpus so a typical Bengaluru
 * PG agreement with ~10 findings and 8 omissions lands in the low 40s.
 */
const FLAG_WEIGHT: Record<string, number> = {
  critical: 8,
  high: 5,
  medium: 3,
  low: 1.5,
};
const MISSING_WEIGHT: Record<string, number> = { critical: 4, high: 3, medium: 2, low: 1 };
const K = 56;

function computeScore(flags: RedFlag[], missing: MissingClause[]) {
  const penalty =
    flags.reduce((a, f) => a + (FLAG_WEIGHT[f.severity] ?? 3), 0) +
    missing.reduce((a, m) => a + (MISSING_WEIGHT[m.severity] ?? 2), 0);
  return Math.max(1, Math.min(100, Math.round((100 * K) / (K + penalty))));
}

/**
 * Per-category score, derived from the findings that actually survived the
 * profile filter — so the breakdown bars always agree with the flag list and
 * the headline score instead of being hard-coded.
 */
function buildBreakdown(flags: RedFlag[], missing: MissingClause[]): AnalysisReport["score_breakdown"] {
  const CATS: RedFlag["category"][] = [
    "deposit",
    "lockin",
    "escalation",
    "notice_asymmetry",
    "entry_rights",
    "maintenance",
    "eviction",
    "hidden_charges",
  ];
  const rows = CATS.map((category) => {
    const own = flags.filter((f) => f.category === category);
    const penalty = own.reduce((a, f) => a + (FLAG_WEIGHT[f.severity] ?? 3), 0);
    return {
      category,
      // No findings in a family = 0 (fair). Saturating, same shape as the total.
      score: own.length === 0 ? 0 : Math.min(100, Math.round((100 * penalty) / (penalty + 9))),
      findings: own.length,
    };
  });
  const missingPenalty = missing.reduce((a, m) => a + (MISSING_WEIGHT[m.severity] ?? 2), 0);
  rows.push({
    category: "missing_clauses",
    score: missing.length === 0 ? 0 : Math.min(100, Math.round((100 * missingPenalty) / (missingPenalty + 9))),
    findings: missing.length,
  });
  return rows;
}

/* ── Comparison fixture ─────────────────────────────────────── */

export function buildDemoComparison(a: string, b: string): ComparisonResult {
  const scoreA = 41;
  const scoreB = 72;
  return {
    id: `cmp-${a}-${b}`,
    label_a: "PG — Koramangala 5th Block (₹14,500)",
    label_b: "PG — Indiranagar 12th Main (₹16,800)",
    score_a: scoreA,
    score_b: scoreB,
    rows: FAIR_BASELINE.map((row, i) => {
      const A = [
        "₹87,000 (6 months)",
        "Not stated",
        "None / full forfeiture",
        "Tenant 3 mo · Landlord 1 mo",
        "11 months",
        "15% + uncapped",
        "Any time, no notice",
        "Tenant pays all",
        "₹12/unit",
        "Landlord's opinion",
      ];
      const B = [
        "₹50,400 (3 months)",
        "30 days of vacant possession",
        "Actual damage, itemised",
        "1 month both sides",
        "6 months",
        "5% once at renewal",
        "24h notice, 10am–6pm",
        "Landlord: structural",
        "Actual BESCOM tariff",
        "Rent Authority",
      ];
      return {
        term: row.term,
        a: A[i],
        b: B[i],
        winner: (i === 0 ? "b" : i === 5 ? "tie" : "b") as "a" | "b" | "tie",
        note: row.why,
      };
    }),
    recommendation:
      "Offer B (Indiranagar) is clearly the safer agreement despite costing ₹2,300 more per month. Over 12 months you pay ₹27,600 extra in rent, but Offer A exposes you to ₹87,000 in a discretionary deposit, an ₹1.01 lakh early-exit liability, and ₹6,400/month of hidden charges — an expected cost difference of roughly ₹1.05 lakh in A's disfavour. Offer B is also the only one of the two that states a deposit refund timeline, which is the single clause that determines whether you ever get your money back.",
    baseline_gaps: {
      side: "a",
      missing: [
        "Deposit refund timeline",
        "Itemised deduction list",
        "Move-in inventory",
        "Force majeure / rent abatement",
        "Quiet enjoyment",
      ],
    },
  };
}

/* ── Benchmark fixture ──────────────────────────────────────── */

const BENCH: Record<string, { rent: number; depMonths: number; maint: number }> = {
  "PG Single": { rent: 14800, depMonths: 3, maint: 1200 },
  "PG Double": { rent: 9800, depMonths: 2.5, maint: 900 },
  "PG Triple": { rent: 7600, depMonths: 2, maint: 800 },
  "1BHK": { rent: 22000, depMonths: 6, maint: 2500 },
  "2BHK": { rent: 34000, depMonths: 6, maint: 3800 },
  "3BHK": { rent: 52000, depMonths: 6, maint: 5200 },
  Studio: { rent: 18500, depMonths: 4, maint: 2000 },
};

const LOCALITY_FACTOR: Record<string, number> = {
  koramangala: 1.18,
  indiranagar: 1.24,
  hsr: 1.1,
  whitefield: 0.95,
  electronic: 0.86,
  jayanagar: 1.05,
  btm: 0.82,
  marathahalli: 0.88,
  hebbal: 0.97,
  andheri: 1.2,
  bandra: 1.55,
  pune: 0.9,
  kothrud: 0.85,
  hinjewadi: 0.82,
};

export function buildDemoBenchmarks(q: BenchmarkQuery): Benchmark[] {
  const base = BENCH[q.property_type] ?? BENCH["PG Single"];
  const key = Object.keys(LOCALITY_FACTOR).find((k) =>
    q.locality.toLowerCase().includes(k)
  );
  const factor = key ? LOCALITY_FACTOR[key] : 1;
  const furnishedFactor = q.furnished === "full" ? 1.15 : q.furnished === "semi" ? 1.06 : 1;
  const rent = Math.round((base.rent * factor * furnishedFactor) / 100) * 100;
  const depMonths = q.property_type.startsWith("PG") ? Math.min(3, base.depMonths) : base.depMonths;

  return [
    {
      locality: q.locality || "Bengaluru (city median)",
      city: q.city || "Bengaluru",
      property_type: `${q.property_type}${q.furnished ? ` · ${q.furnished}-furnished` : ""}`,
      monthly_rent_inr: rent,
      deposit_months: depMonths,
      deposit_inr: Math.round(rent * depMonths),
      maintenance_inr: Math.round(base.maint * factor),
      source: "RentGuard locality index — aggregated public listings + user submissions",
      sample_size: 380,
      as_of: "2026-10-01",
    },
    {
      locality: q.locality ? `Within 2 km of ${q.locality}` : "Nearby localities",
      city: q.city || "Bengaluru",
      property_type: `${q.property_type} (25th–75th percentile)`,
      monthly_rent_inr: Math.round(rent * 1.14),
      deposit_months: depMonths,
      deposit_inr: Math.round(rent * 1.14 * depMonths),
      maintenance_inr: Math.round(base.maint * factor * 1.1),
      source: "RentGuard locality index — upper quartile band",
      sample_size: 145,
      as_of: "2026-10-01",
    },
    {
      locality: q.locality ? `Budget options near ${q.locality}` : "Budget band",
      city: q.city || "Bengaluru",
      property_type: `${q.property_type} (10th–25th percentile)`,
      monthly_rent_inr: Math.round(rent * 0.82),
      deposit_months: Math.max(1, depMonths - 1),
      deposit_inr: Math.round(rent * 0.82 * Math.max(1, depMonths - 1)),
      maintenance_inr: Math.round(base.maint * factor * 0.8),
      source: "RentGuard locality index — lower quartile band",
      sample_size: 210,
      as_of: "2026-10-01",
    },
  ];
}
