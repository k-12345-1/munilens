/* The coverage brief. Every line lists the facts that support it. */
export const FINDINGS=[
{id:'wall',level:'High',title:'$650 million comes due in two years',short:'That is fiscal 2030 and 2031, right after the main building years.',
 text:'The audit shows $324.5M due in fiscal 2030 and $225.7M in fiscal 2031. But its 2031 figure counts only $200M of the $300M Series A bonds, because the bonds closed after year-end. Adding the other $100M brings the two years to $650.2M.',
 why:'Two large payments land back to back, soon after a $3.3B building program that runs through fiscal 2029.',src:['sched','terms_a','issued','taxable','capex']},
{id:'extend',level:'High',title:'The due dates can move, but not automatically',short:'The bonds are due in 2031 and 2035. They could stretch to 2066 if conditions are met.',
 text:'Series A matures in 2031 and Series B in 2035. When the bonds become callable, three months before each maturity, Stanford Health Care can convert them to a new rate period and move the maturity as late as August 15, 2066.',
 why:'It is an alternative to paying off or refinancing the bonds. It needs a bond counsel opinion, and enough new buyers to take out current holders.',src:['max_mat','extend','call','cond1','cond2']},
{id:'cp',level:'High',title:'The hospital can now borrow $300 million more, short term',short:'The limit went up. That does not mean it borrowed the money.',
 text:'The two programs were combined on November 5, 2026. This is room to borrow, not new borrowing. The official statement said there were no plans to issue notes at the time.',
 why:'The larger limit could bridge construction costs before the next long-term bond sale.',src:['cp_up','cp_plan','cp_noplan']},
{id:'debt',level:'Medium',title:'Year-end debt leaves out $278 million',short:'This deal closed after the books did.',
 text:'The audit reports $2,866.1M of debt at August 31, 2026. Adding both series and removing the $200M of commercial paper they repay gives $3,144.2M.',
 why:'Any ratio built on the audited total alone will look lower than debt after closing.',src:['debt','issued','cp_repay']},
{id:'land',level:'Medium',title:'It bought $291 million of property right after year-end',short:'The purchase closed one day later, so most of it is not in the cash balance.',
 text:'The purchase closed on September 1, 2026, one day after year-end, so most of the cost is not in the year-end cash balance of $691.6M.',
 why:'It is a large use of cash that is easy to miss in the main statements.',src:['land','cash']},
{id:'sp',level:'Medium',title:'One credit rating beat expectations',short:'S&P gave the bonds AA. The proposal expected AA-.',
 text:'The September proposal expected AA-. The bonds were rated AA with a stable outlook. Moody\u2019s and Fitch matched expectations.',
 why:'The documents do not say why. It is worth asking before quoting the rating.',src:['exp_rating','ratings']}
];
export const ASKS=[
{id:'q1',q:'What is your plan for the $650 million due in 2030 and 2031?',why:'The payments come right after the main building years.',src:['sched','terms_a']},
{id:'q2',q:'In 2031, would you extend the Series A bonds, refinance them, or pay them off?',why:'The choice opens on May 15, 2031.',src:['call','extend']},
{id:'q3',q:'What is the extra $300 million of short-term borrowing for?',why:'The limit grew, but no plan to use it was stated.',src:['cp_up','cp_noplan']},
{id:'q4',q:'How did you pay for the property, and does it change your borrowing plans?',why:'It closed the day after year-end.',src:['land']},
{id:'q5',q:'When will the cancer center need long-term money?',why:'It could cost $5.0B, and building is expected to start in 2030.',src:['smcc','cancer']}
];
/* Cells are [text, fact id]. */
export const RECON=[
{item:'Amount raised',pr:['$500.0M requested','ask'],os:['$478.0M principal plus $22.0M premium','sources'],fs:['$478.0M principal plus $22.0M premium','issued'],r:'Explained',note:'Buyers paid extra, so $478.0M of bonds raised $500.0M.'},
{item:'Repaying short-term debt',pr:['$200.0M','pr_cp'],os:['$200.0M, all from Series A','sources'],fs:['$200.0M, from Series A and Series B','cp_repay'],r:'Needs review',note:'The amount agrees. Which bonds paid for it does not.'},
{item:'S&P rating',pr:['AA- expected','exp_rating'],os:['AA, stable','ratings'],fs:['Not covered',null],r:'Changed',note:'One step higher than expected.'},
{item:'Underwriters\u2019 pay',pr:['$1,545,077 estimated','pr_cost'],os:['$1,419,769','uw'],fs:['Not covered',null],r:'Changed',note:'$125,308 less than estimated.'},
{item:'Total financing costs',pr:['$3,353,737 estimated','pr_cost'],os:['$3,188,269 estimated','sources'],fs:['Not covered',null],r:'Changed',note:'$165,468 less than estimated.'},
{item:'Interest rate',pr:['Not set yet',null],os:['5.00% on both series','terms_a'],fs:['5% on both series','issued'],r:'Matched',note:'Set after the proposal was written.'},
{item:'Due dates',pr:['Term of up to 40 years','ask'],os:['2031 and 2035, extendable to 2066','max_mat'],fs:['Fiscal 2031 and 2035','issued'],r:'Explained',note:'The audit leaves out the option to extend.'},
{item:'Short-term borrowing limit',pr:['Not covered',null],os:['$650.0M planned','cp_plan'],fs:['$650.0M in effect','cp_up'],r:'Matched',note:'The plan was carried out on November 5, 2026.'},
{item:'Underwriters',pr:['Goldman Sachs and J.P. Morgan','pr_uw'],os:['Goldman Sachs and J.P. Morgan','jpm'],fs:['Not covered',null],r:'Matched',note:'Goldman Sachs is the lead.'}
];
