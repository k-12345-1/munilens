/* The coverage brief. Every line lists the facts that support it. */
export const FINDINGS=[
{id:'wall',title:'$650M comes due across 2030 and 2031',short:'The audit alone shows $550M.',
 text:'The audited schedule shows $324.5M in FY2030 and $225.7M in FY2031. The FY2031 figure includes only the $200M of commercial paper that the 2026 bonds refinanced. Adding the other $100M of Series A brings the two years to $650.2M. This assumes no later debt changes.',
 why:'Two large maturities land back to back, just after a $3.3B capital plan that runs through FY2029.',src:['sched','terms_a','issued','taxable','capex']},
{id:'extend',title:'The maturities can be extended to 2066',short:'Only through a conversion and mandatory tender.',
 text:'Each series becomes callable three months before its maturity. From then, Stanford Health Care can convert it to a new interest rate period and extend the maturity to as late as August 15, 2066. Conversion requires a bond counsel opinion and enough funds, usually remarketing proceeds, to pay tendering holders.',
 why:'Ask whether management expects to refinance, extend, or retire Series A before its 2031 maturity.',src:['max_mat','extend','call','cond1','cond2']},
{id:'cp',title:'Commercial paper limit is up $300M',short:'More room to borrow, not new debt.',
 text:'The tax-exempt and taxable programs were combined on November 5, 2026, and the limit rose from $350M to $650M. At the time of the offering, the official statement disclosed no plans to issue notes.',
 why:'The program could bridge construction spending ahead of the next long-term issue.',src:['cp_up','cp_plan','cp_noplan']},
{id:'debt',title:'Year-end debt does not include this deal',short:'The bonds closed after the audit date.',
 text:'The audit reports $2,866.1M of debt at August 31, 2026. Adding both series, and removing the $200M of commercial paper they refinanced, gives $3,144.2M pro forma.',
 why:'Leverage ratios based only on the year-end balance will understate debt after closing.',src:['debt','issued','cp_repay']},
{id:'land',title:'A $291M property purchase came after year-end',short:'Most of it is not in reported cash.',
 text:'Stanford Health Care bought the property from Stanford University one day after the fiscal year ended. A $10M deposit was paid before year-end. Reported cash and cash equivalents were $691.6M.',
 why:'Adjust liquidity for the purchase before comparing it with peers.',src:['land','cash']},
{id:'sp',title:'S&P rated the bonds higher than expected',short:'AA, against AA- in the proposal.',
 text:'Moody\u2019s and Fitch matched the ratings expected in the September proposal. S&P came in one notch higher.',
 why:'The documents do not explain the difference, so confirm the rationale before citing it.',src:['exp_rating','ratings']}
];
export const ASKS=[
{id:'q1',q:'What is your plan for the $650M due in 2030 and 2031?',why:'Both years follow the main capital spending period.',src:['sched','terms_a']},
{id:'q2',q:'Would you refinance, extend, or retire Series A?',why:'Optional redemption and conversion both open on May 15, 2031.',src:['call','extend']},
{id:'q3',q:'How will you use the larger commercial paper program?',why:'Authorization rose by $300M, with no issuance plans disclosed at the offering.',src:['cp_up','cp_noplan']},
{id:'q4',q:'How did you fund the property purchase?',why:'It closed one day after year-end.',src:['land']},
{id:'q5',q:'When will the cancer center need long-term financing?',why:'Estimated cost is $5.0B, with construction expected to begin in 2030.',src:['smcc','cancer']}
];
/* Cells are [text, fact id]. */
export const RECON=[
{item:'Financing size',pr:['$500.0M requested','ask'],os:['$478.0M principal plus $22.0M premium','sources'],fs:['$478.0M principal plus $22.0M premium','issued'],r:'Explained',note:'Principal plus original issue premium equals gross bond proceeds.'},
{item:'Commercial paper refinancing',pr:['$200.0M','pr_cp'],os:['$200.0M, all from Series A','sources'],fs:['$200.0M, from Series A and Series B','cp_repay'],r:'Needs review',note:'The official statement credits Series A. The audit credits both series. A person should confirm which is right.'},
{chg:'+1 notch',item:'S&P rating',pr:['AA- expected','exp_rating'],os:['AA, stable','ratings'],fs:['Not covered',null],r:'Changed',note:'Final rating above the preliminary expectation.'},
{chg:'-8.1%',item:'Underwriting compensation',pr:['$1,545,077 estimated','pr_cost'],os:['$1,419,769','uw'],fs:['Not covered',null],r:'Changed',note:'$125,308 below the estimate. Paid by the hospital, not netted from the purchase price.'},
{chg:'-4.9%',item:'Financing costs',pr:['$3,353,737 estimated','pr_cost'],os:['$3,188,269 estimated','sources'],fs:['Not covered',null],r:'Changed',note:'$165,468 below the estimate.'},
{item:'Coupon',pr:['Not set yet',null],os:['5.00% on both series','terms_a'],fs:['5% on both series','issued'],r:'Matched',note:'Set after the proposal was written.'},
{item:'Maturity',pr:['Term of up to 40 years','ask'],os:['2031 and 2035, extendable to 2066','max_mat'],fs:['Fiscal 2031 and 2035','issued'],r:'Explained',note:'The audit does not mention the conditional extension.'},
{item:'Commercial paper authorization',pr:['Not covered',null],os:['$650.0M planned','cp_plan'],fs:['$650.0M in effect','cp_up'],r:'Matched',note:'The plan was carried out on November 5, 2026.'},
{item:'Underwriters',pr:['Goldman Sachs and J.P. Morgan','pr_uw'],os:['Goldman Sachs and J.P. Morgan','jpm'],fs:['Not covered',null],r:'Matched',note:'Goldman Sachs is the representative.'}
];
/* Follow-ups the three documents leave open. */
export const OPEN=[
{id:'o1',t:'Confirm which series repaid the $200M of commercial paper',why:'The official statement credits Series A. The audit credits both series.',src:['sources','cp_repay']},
{id:'o2',t:'Ask why S&P rated the bonds one notch higher',why:'The documents do not explain the change from AA- to AA.',src:['exp_rating','ratings']},
{id:'o3',t:'Replace estimated financing costs with final costs',why:'The official statement still lists $3.2M as an estimate.',src:['sources']}
];
