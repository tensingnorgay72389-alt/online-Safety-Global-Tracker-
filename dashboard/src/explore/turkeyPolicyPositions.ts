// Source-reviewed proposition-specific positions. Reuse original event IDs and URLs;
// multiple positions from one statement never create duplicate timeline entries.
export type ReviewedPolicyPosition={instrument:string;proposition:string;stance:string;rationale:string}
const law='TR-LAW-7578-2026',reg='TR-YON-SAS-2026'
const ban='Under-15 social network access restriction'
const verify='Mandatory social network age verification and privacy safeguards'
const games='Game platform age ratings, parental controls and local representation'
const ratings='Game age and content ratings'
const p=(instrument:string,proposition:string,stance:string,rationale:string):ReviewedPolicyPosition=>({instrument,proposition,stance,rationale})
export const turkeyPolicyPositions:Record<string,ReviewedPolicyPosition[]>={
 "TR-20261227-GOKTAS":[{"instrument": "TR-YON-SAS-2026", "proposition": "Private child accounts and restrictions on unsolicited contact", "stance": "Supports private child accounts and contact restrictions", "rationale": "Explicitly stated children’s accounts should not be publicly visible and unknown users should not directly contact them."}, {"instrument": "TR-YON-SAS-2026", "proposition": "Limits on addictive features for children", "stance": "Supports limits on addictive features", "rationale": "Called for restrictions on features that elevate addiction risk for children."}, {"instrument": "TR-LAW-7578-2026", "proposition": "Social network provider child safety duties", "stance": "Supports social network-provider duties", "rationale": "Argued platforms must provide age-appropriate services, fulfill responsibilities, and face implementation oversight."}],
 'TR-20260420-ERDOGAN':[
  p(law,ban,'Supports the under-15 restriction','Endorsed the restriction and stronger child protection.'),
  p(law,verify,'Supports stronger age verification','Called for identity and age checks and controls against circumvention.'),
 ],
 'TR-20261124-ERDOGAN':[
  p(law,ban,'Supports the under-15 restriction','Defended the operative restrictions and differentiated services for teenagers.'),
  p(reg,'Differentiated services and parental controls for ages 15 to 17','Supports differentiated services','Emphasized controlled services, parental oversight and platform responsibility.'),
 ],
 'TR-20261223-GOKTAS':[
  p(reg,'Differentiated services and parental controls for ages 15 to 17','Supports implementation','Confirmed separate teen accounts and limits on unknown followers and live streaming.'),
  p(reg,'Implementation of existing-account age verification by March 31, 2027','Supports implementation','Confirmed the transition deadline and re-verification arrangements.'),
 ],
 'TR-20260421-POYRAZ':[p(law,ban,'Opposes reliance on the under-15 restriction','Argued that prohibitions cannot substitute for parental digital literacy and education.')],
 'TR-20260421-AKCAY':[
  p(law,'Social network provider child safety duties','Supports social network-provider duties','Described the duties as overdue and necessary steps.'),
  p(law,games,'Supports game rating and representation duties','Endorsed the age classification and representative requirements as necessary protection.'),
  p(law,ratings,'Supports game age ratings','Endorsed age classification as a necessary protective step.'),
 ],
 'TR-20260421-AKBASOGLU':[p(law,ban,'Supports the under-15 restriction','Defended the measure as preventive protection and regulation.')],
 'TR-20260421-OZTUNC':[p(law,'Controls on children’s access to violent games and in-game purchases','Supports stronger child safeguards','Raised concern about children accessing violent games and paying with parents’ cards.')],
 'TR-20260421-OZYAVUZ':[
  p(law,verify,'Supports age and identity checks','Advocated age and identity controls.'),
  p(law,'Controls on children’s access to violent games and in-game purchases','Supports age-based restrictions on violent games','Called for restrictions on violent games appropriate to age.'),
 ],
 'TR-20260421-OZTURK':[
  p(law,ban,'Opposes blanket restrictions','Advocated literacy and platform accountability instead of blanket restrictions.'),
  p(law,verify,'Opposes the proposed token design','Argued the e-government token proposal risks linking accounts to state-held identity data.'),
 ],
 'TR-20260421-GURBAN':[p(law,verify,'Qualified opposition to the proposed verification design','Agreed on protecting children, but criticized absent technical standards and privacy guarantees; called for safe methods.')],
 'TR-20260421-ESEN':[p(law,games,'Conditional support for game platform duties','Supported ratings, representation and parental controls; sought risk-based thresholds, PEGI/ESRB recognition, independent audits and proportionate sanctions.'), p(law,ratings,'Qualified support for game ratings','Supported age classification but sought recognition of PEGI and ESRB rather than reinventing standards.')],
 'TR-COM-20260422-ELMAS':[p(law,ratings,'Supports observance of game age ratings','Called for application of game age ratings and digital safety guidance.')],
 'TR-COM-20260701-OZTURK':[p(law,ratings,'Qualified support for more granular classification','Called for more granular categories beyond simple age thresholds and developer detection of harmful content.')],
 'TR-CHILD-DIGITAL-3913-REFILED':[p('TR-CHILD-DIGITAL-3913-2026','Child digital use quotas and nighttime limits','Supports the proposed limits','Refiled the proposal for under-16 usage quotas and nighttime limits.'),p('TR-CHILD-DIGITAL-3913-2026','Prohibit chance-based rewards and compulsory micropayments in children’s games','Supports the proposed prohibition','The signed draft proposes a prohibition in games directed at children, not a current enacted ban.')],
 'TR-20260421-OZKAN':[
  p(law,ban,'Supports the under-15 restriction','Explicitly advocated excluding under-15s from social media.'),
  p(law,'Additional statutory gaming age and usage limits','Supports additional gaming limits','Advocated categorical restrictions and child gameplay time limits.'),
  p(law,'Explicit prohibition of virtual gambling for under-18s','Supports an explicit prohibition','Advocated a specific under-18 virtual gambling ban.'),
 ],
}
