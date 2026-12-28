// Source-reviewed proposition-specific positions. Reuse original event IDs and URLs;
// multiple positions from one statement never create duplicate timeline entries.
export type ReviewedPolicyPosition={instrument:string;proposition:string;stance:string;rationale:string}
const law='TR-LAW-7578-2026',reg='TR-YON-SAS-2026'
const ban='Under-15 social network access restriction'
const verify='Mandatory social network age verification and privacy safeguards'
const games='Game platform age ratings, parental controls and local representation'
const p=(instrument:string,proposition:string,stance:string,rationale:string):ReviewedPolicyPosition=>({instrument,proposition,stance,rationale})
export const turkeyPolicyPositions:Record<string,ReviewedPolicyPosition[]>={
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
 'TR-20260421-ESEN':[p(law,games,'Conditional support for game platform duties','Supported ratings, representation and parental controls; sought risk-based thresholds, PEGI/ESRB recognition, independent audits and proportionate sanctions.')],
 'TR-20260421-OZKAN':[
  p(law,ban,'Supports the under-15 restriction','Explicitly advocated excluding under-15s from social media.'),
  p(law,'Additional statutory gaming age and usage limits','Supports additional gaming limits','Advocated categorical restrictions and child gameplay time limits.'),
  p(law,'Explicit prohibition of virtual gambling for under-18s','Supports an explicit prohibition','Advocated a specific under-18 virtual gambling ban.'),
 ],
}
