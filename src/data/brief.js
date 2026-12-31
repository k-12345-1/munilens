/* The coverage brief. Every line lists the facts that support it. */
export const FINDINGS=[
{id:'wall',level:'High',title:'About $650 million comes due in fiscal 2030 and 2031',
 text:'The audit shows $324.5M due in fiscal 2030 and $225.7M in fiscal 2031. But its 2031 figure counts only $200M of the $300M Series A bonds, because the bonds closed after year-end. Adding the other $100M brings the two years to $650.2M.',
 why:'Two large payments land back to back, soon after a $3.3B building program that runs through fiscal 2029.',src:['sched','terms_a','issued','taxable','capex']},
{id:'extend',level:'High',title:'Both series can be extended, but only if several conditions are met',
 text:'Series A matures in 2031 and Series B in 2035. When the bonds become callable, three months before each maturity, Stanford Health Care can convert them to a new rate period and move the maturity as late as August 15, 2066.',
 why:'It is an alternative to paying off or refinancing the bonds. It needs a bond counsel opinion, and enough new buyers to take out current holders.',src:['max_mat','extend','call','cond1','cond2']},
{id:'cp',level:'High',title:'Commercial paper limit rose from $350 million to $650 million',
 text:'The two programs were combined on November 5, 2026. This is room to borrow, not new borrowing. The official statement said there were no plans to issue notes at the time.',
 why:'The larger limit could bridge construction costs before the next long-term bond sale.',src:['cp_up','cp_plan','cp_noplan']},
{id:'debt',level:'Medium',title:'Year-end debt leaves out $278 million added by this deal',
 text:'The audit reports $2,866.1M of debt at August 31, 2026. Adding both series and removing the $200M of commercial paper they repay gives $3,144.2M.',
 why:'Any ratio built on the audited total alone will look lower than debt after closing.',src:['debt','issued','cp_repay']},
{id:'land',level:'Medium',title:'$291.4 million property purchase from Stanford University',
 text:'The purchase closed on September 1, 2026, one day after year-end, so most of the cost is not in the year-end cash balance of $691.6M.',
 why:'It is a large use of cash that is easy to miss in the main statements.',src:['land','cash']},
{id:'sp',level:'Medium',title:'S&P\u2019s rating came in one step above the proposal',
 text:'The September proposal expected AA-. The bonds were rated AA with a stable outlook. Moody\u2019s and Fitch matched expectations.',
 why:'The documents do not say why. It is worth asking before quoting the rating.',src:['exp_rating','ratings']}
];
export const ASKS=[
{id:'q1',q:'How are you thinking about the roughly $650 million due in fiscal 2030 and 2031?',why:'The two payments follow your main building years.',src:['sched','terms_a']},
{id:'q2',q:'What would make you extend the Series A bonds in 2031 instead of paying them off or refinancing them?',why:'The choice opens on May 15, 2031.',src:['call','extend']},
{id:'q3',q:'What spending is the larger commercial paper program meant to cover, and when might you use it?',why:'The limit grew by $300M with no stated plan to issue.',src:['cp_up','cp_noplan']},
{id:'q4',q:'How did you pay for the September property purchase, and does it change your borrowing plans?',why:'It closed the day after year-end.',src:['land']},
{id:'q5',q:'When do you expect the cancer center to need long-term financing?',why:'The project is estimated at $5.0B, and construction is expected to begin in 2030, when the first large payment is due.',src:['smcc','cancer']}
];
/* Cells are [text, fact id]. */
export const RECON=[
{item:'Size of the financing',pr:['$500.0M requested','ask'],os:['$478.0M principal plus $22.0M premium','sources'],fs:['$478.0M principal plus $22.0M premium','issued'],r:'Explained',note:'Buyers paid more than face value, so $478.0M of bonds raised $500.0M. Principal, premium, and proceeds are different numbers.'},
{item:'Repaying commercial paper',pr:['$200.0M','pr_cp'],os:['$200.0M, all from Series A','sources'],fs:['$200.0M, from Series A and Series B','cp_repay'],r:'Needs review',note:'The amount agrees, but the source does not. The official statement assigns all of it to Series A. The audit describes proceeds of both series. A person should confirm which is right.'},
{item:'S&P rating',pr:['AA- expected','exp_rating'],os:['AA, stable','ratings'],fs:['Not covered',null],r:'Changed',note:'One step higher than expected. The documents do not explain the difference.'},
{item:'Underwriters\u2019 compensation',pr:['$1,545,077 estimated','pr_cost'],os:['$1,419,769','uw'],fs:['Not covered',null],r:'Changed',note:'$863,070.73 for Series A plus $556,698.06 for Series B. That is $125,308 less than estimated.'},
{item:'All financing costs',pr:['$3,353,737 estimated','pr_cost'],os:['$3,188,269 estimated','sources'],fs:['Not covered',null],r:'Changed',note:'$165,468 less than the proposal. Stanford Health Care pays these from its own funds, not from bond proceeds.'},
{item:'Coupon',pr:['Not set yet',null],os:['5.00% on both series','terms_a'],fs:['5% on both series','issued'],r:'Matched',note:'The proposal came before pricing, so a blank there is expected.'},
{item:'Maturity',pr:['Term of up to 40 years','ask'],os:['2031 and 2035, extendable to 2066','max_mat'],fs:['Fiscal 2031 and 2035','issued'],r:'Explained',note:'All three fit together. The audit gives the scheduled dates and does not mention the option to extend.'},
{item:'Commercial paper limit',pr:['Not covered',null],os:['$650.0M planned','cp_plan'],fs:['$650.0M in effect','cp_up'],r:'Matched',note:'The plan in the official statement was carried out on November 5, 2026.'},
{item:'Underwriters',pr:['Goldman Sachs and J.P. Morgan','pr_uw'],os:['Goldman Sachs and J.P. Morgan','jpm'],fs:['Not covered',null],r:'Matched',note:'Goldman Sachs is the representative of the underwriters.'}
];
