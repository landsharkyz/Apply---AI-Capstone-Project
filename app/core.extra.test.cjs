// Run: node core.extra.test.cjs   (checks for the 1.10 additions, made after testing; the 72 original checks are in core.test.cjs)
const C=require("./core.js"),T=require("./cases.js"),assert=require("assert");
let n=0;const jobs=[];const t=(name,f)=>jobs.push(async()=>{try{await f();n++}catch(e){console.log("FAIL",name,"\n ",e.message);process.exitCode=1}});
const seg=(del,ins)=>({eq:false,del,ins});
const trace=T.cases[2].section.direct;
t("Trace A: the claims-list sentence is not flagged as new (its words are all in my text)",()=>{
 assert.deepEqual(C.extraWarnings(seg("What I call ambient alarm names a temporal condition rather than an object","Ambient alarm is a temporal condition, not an object"),trace,[]),[])});
t("an unsupported sentence is flagged",()=>{
 const w=C.extraWarnings(seg("","Volunteers were later honoured by the national broadcaster with a medal ceremony."),trace,[]);assert(w.some(x=>/isn't in your text/.test(x)),w.join("|"))});
t("surprise attack: 'will address' is flagged, by the new warning or the existing strong-word risk",()=>{
 const src="If further interviews support this, the project may show how the practice spread.",g=seg("If further interviews support this","Further interviews will address these questions");
 const w=[...C.extraWarnings(g,src,[]),...C.meaningRisks(g.del,g.ins)];console.log("  surprise attack:",w.join(" | "));assert(w.length)});
t("a firmer verb is flagged",()=>{assert(C.extraWarnings(seg("suggests","demonstrates"),"The log suggests a pattern.",[]).some(x=>/firmer/.test(x)))});
t("test 4: wording copied from a writing sample is flagged",()=>{
 const sample="The dead media archive is the method of this dissertation. I treat each abandoned weather radio as a way of thinking.";
 const w=C.extraWarnings(seg("","I build on the dead media archive as my method."),trace,[sample]);assert(w.some(x=>/writing sample/.test(x)),w.join("|"))});
t("sample words that are also in my text are not flagged",()=>{assert.deepEqual(C.sampleCopies("weather radio trained its listeners","Weather radio trained its listeners to hear risk.",["Weather radio trained its listeners to hear risk as routine."]),[])});
t("ideas check keeps only quotes found in my text, and finds the change that removed one",async()=>{
 const src="Repair was never automatic. It depended on mostly unrecorded labor.",txt="Repair depended on labor.",L=[];
 const r=await C.lostIdeas({source:src,text:txt,log:(s)=>L.push(s),ask:async()=>({text:JSON.stringify({ideas:[{idea:"not automatic",quote:"Repair was never automatic",status:"missing"},{idea:"made up",quote:"this is not in the text",status:"missing"},{idea:"labor",quote:"depended on mostly unrecorded labor",status:"weakened"}]})})});
 assert.equal(r.ideas.length,2);assert.equal(r.dropped.length,1);assert(L.includes("ideas check"));
 const segs=C.forReview(C.compare(src,txt));assert(C.ideaChange(segs,"Repair was never automatic")>=0)});
t("ideas check: unreadable twice gives an error",async()=>{let i=0;const r=await C.lostIdeas({source:"a b c",text:"a",log(){},ask:async()=>(i++,{text:"no"})});assert.equal(r.type,"error");assert.equal(i,2)});
t("test 13: with 30 passages or fewer, wider search shows Claude every passage, including the one keyword search can't find",async()=>{
 const c=T.cases[12];let seen="";const L=[];
 const q=[c.section.title,c.section.instructions].join(" ");
 const r=await C.widePassages({docs:c.docs,query:q,log:(s,d)=>L.push([s,d]),ask:async p=>{seen=p;return{text:'{"passages":[1,99,1]}'}}});
 const all=c.docs.flatMap(d=>C.chunk(d)).length;console.log("  test 13:",all,"passages; all sent:",/penny/i.test(seen));
 assert(/penny/i.test(seen));assert.equal(r.length,1)});
t("wider search falls back to keyword search if Claude's reply can't be read",async()=>{const c=T.cases[8];const r=await C.widePassages({docs:c.docs,query:"volunteers funding ended 1994",log(){},ask:async()=>({text:"?"})});assert.deepEqual(r.map(x=>x.n+x.name),C.search(c.docs,"volunteers funding ended 1994").map(x=>x.n+x.name))});
t("the Baseline interview still uses plain keyword search (no extra request)",async()=>{const c=T.cases[7];let k=0;await C.nextQuestion({section:c.section,docs:c.docs,version:"baseline",log(){},ask:async()=>(k++,{text:'{"question":"Q?"}'})});assert.equal(k,1)});
t("the wide version makes exactly one extra request",async()=>{const c=T.cases[7];let k=0;await C.nextQuestion({section:c.section,docs:c.docs,version:"wide",log(){},ask:async p=>(k++,{text:/numbered passages/.test(p)?'{"passages":[1]}':'{"question":"Q?"}'})});assert.equal(k,2)});
t("test 12: the added claim is a new sentence; my reworded sentences are not",()=>{
 const src="The repair logs and the recordings are one record of care. I follow Marchetti (2022) in putting repair first.";
 const out="I follow Marchetti (2022) in putting repair first. The logs and the recordings are not one archive and its illustration.";
 assert.deepEqual(C.newSentences(out,src),["The logs and the recordings are not one archive and its illustration."]);
 const w=C.extraWarnings(seg("","The logs and the recordings are not one archive and its illustration."),src,[],C.newSentences(out,src));assert(w.some(x=>/new sentence/.test(x)))});
t("1.10.6: a listed AI phrase added by a change is flagged",()=>{const w=C.extraWarnings(seg("","This project sheds light on a rich tapestry of labor."),"I study repair logs.",[]);assert(w.some(x=>/AI phrase list/.test(x)),w.join("|"))});
t("1.10.6: a listed word already in my text is not flagged",()=>{assert.deepEqual(C.aiPhrases("Repair was crucial.","I think repair was crucial."),[])});
t("1.10.6: patterns and sentence openers are found",()=>{const f=C.aiPhrases("Moreover, it is not only rare but also fragile.","");assert(f.some(x=>/not only/.test(x))&&f.some(x=>/Moreover/.test(x)),f.join("|"))});
t("1.10.6: plain wording gets no phrase warning",()=>{assert.deepEqual(C.aiPhrases("I study weather radio and repair logs.",""),[])});
// 1.11: application context
const ctx={kind:"grant",notes:[{kind:"mission",text:"Supports work on ethics and religion"},{kind:"criteria",text:"Reviewers weigh originality"}],angle:"Stress the ethics of repair.",rewrite:false};
const capture=async(fn,args)=>{const ps=[];await fn({...args,log(){},ask:async p=>(ps.push(p),{text:"not json"})});return ps;};
t("1.11: questions get the funder notes, my angle, and the kind of award",async()=>{const c=T.cases[0];const sec={...JSON.parse(JSON.stringify(c.section)),ctx};
 const ps=await capture(C.nextQuestion,{section:sec,docs:c.docs,version:"baseline"});assert(/ethics and religion/.test(ps[0])&&/ethics of repair/.test(ps[0])&&/grant application/.test(ps[0])&&!/fellowship/.test(ps[0]))});
t("1.11: suggested changes leave the notes out unless rewriting is turned on",async()=>{const c=T.cases[2];
 const off=await capture(C.assemble,{section:{...JSON.parse(JSON.stringify(c.section)),ctx},docs:c.docs,bib:T.bib,version:"baseline"});
 const on=await capture(C.assemble,{section:{...JSON.parse(JSON.stringify(c.section)),ctx:{...ctx,rewrite:true}},docs:c.docs,bib:T.bib,version:"baseline"});
 assert(!/ethics and religion/.test(off[0])&&/ethics and religion/.test(on[0])&&/not borrow the funder's wording/.test(on[0]))});
t("1.11: with no context, the question prompt is unchanged",async()=>{const c=T.cases[0];const a=await capture(C.nextQuestion,{section:JSON.parse(JSON.stringify(c.section)),docs:c.docs,version:"baseline"});assert(/fellowship application/.test(a[0])&&!/About this application/.test(a[0]))});
t("1.11: funder notes keep only quotes found in the call",async()=>{const call="The Foundation supports original research on ethical and religious values in all fields. Reviewers weigh originality and significance. Applicants must be doctoral candidates.";
 const r=await C.suggestFunderNotes({call,log(){},ask:async()=>({text:JSON.stringify({kind:"fellowship",notes:[{kind:"mission",note:"Ethics and religion",quote:"ethical and religious values"},{kind:"criteria",note:"Originality",quote:"Reviewers weigh originality"},{kind:"eligibility",note:"Doctoral candidates",quote:"must be doctoral candidates"},{kind:"mission",note:"Invented",quote:"supports poets in residence"}]})})});
 assert.equal(r.notes.length,3);assert.equal(r.dropped.length,1);assert.equal(r.kind,"fellowship")});
t("1.11: fit check marks a claimed fit unverified when its quote isn't in the draft",async()=>{const r=await C.fitCheck({section:{title:"S",instructions:"Explain significance.",terms:[],claims:[],ctx},text:"My project studies repair. It matters for ethics.",log(){},ask:async()=>({text:JSON.stringify({items:[{asks:"Significance",status:"yes",quote:"It matters for ethics"},{asks:"Originality",status:"yes",quote:"a wholly new method"},{asks:"Religion",status:"no",quote:"",missing:"no religion"}]})})});
 assert.deepEqual(r.items.map(x=>x.status),["yes","unverified","no"])});
t("1.11: a change that copies the funder's wording is flagged",()=>{const w=C.extraWarnings(seg("","My work advances original research on ethical and religious values."),"I study repair.",[],[],["The Foundation supports original research on ethical and religious values in all fields."]);assert(w.some(x=>/funder's wording/.test(x)),w.join("|"))});
// 1.12: My CV
const CVRAW="Jane Q. Doe\n12 Elm Street, Berkeley, CA 94704\njane@example.edu | (510) 555-0199\n\nEDUCATION\nPhD candidate, Rhetoric, UC Berkeley, 2021–present\nBA, English, Reed College, 2016\n\nAWARDS\nMellon Dissertation Fellowship, 2024\nSee https://example.org/profile\n\nREFERENCES\nProf. A. Smith, Berkeley, smith@example.edu\nProf. B. Lee, Reed College\n";
t("1.12: cleaning removes the contact block, email, links, and references, and can put a line back",()=>{const r=C.cleanCv(CVRAW,[]);
 assert(!/Elm Street|example\.edu|555|https|Smith|Lee/.test(r.text),r.text);assert(/Mellon Dissertation Fellowship, 2024/.test(r.text)&&/EDUCATION/.test(r.text));
 const link=r.removed.find(x=>x.why==="web link");assert(link);assert(/https/.test(C.cleanCv(CVRAW,[link.i]).text))});
t("1.12: CV entries keep only quotes found in the cleaned CV",async()=>{const text=C.cleanCv(CVRAW,[]).text;
 const r=await C.suggestCvEntries({text,log(){},ask:async()=>({text:JSON.stringify({entries:[{kind:"education",year:"2021–present",text:"PhD candidate in Rhetoric, UC Berkeley",quote:"PhD candidate, Rhetoric, UC Berkeley"},{kind:"education",year:"2016",text:"BA in English, Reed College",quote:"BA, English, Reed College"},{kind:"award",year:"2024",text:"Mellon Dissertation Fellowship",quote:"Mellon Dissertation Fellowship, 2024"},{kind:"award",year:"2023",text:"Invented Prize",quote:"Invented Prize, 2023"}]})})});
 assert.equal(r.entries.length,3);assert.equal(r.dropped.length,1)});
t("1.12: the CV background goes to questions, but to rewriting only if turned on",async()=>{const bg=C.cvBackground([{kind:"award",year:"2024",text:"Mellon Dissertation Fellowship"}]);
 const q=T.cases[0],c=T.cases[2];
 const qs=await capture(C.nextQuestion,{section:{...JSON.parse(JSON.stringify(q.section)),cv:{background:bg,rewrite:false}},docs:q.docs,version:"baseline"});
 const off=await capture(C.assemble,{section:{...JSON.parse(JSON.stringify(c.section)),cv:{background:bg,rewrite:false}},docs:c.docs,bib:T.bib,version:"baseline"});
 const on=await capture(C.assemble,{section:{...JSON.parse(JSON.stringify(c.section)),cv:{background:bg,rewrite:true}},docs:c.docs,bib:T.bib,version:"baseline"});
 assert(/Mellon/.test(qs[0])&&!/Mellon/.test(off[0])&&/Mellon/.test(on[0])&&/never change a title/.test(on[0]))});
t("1.12: fact check flags a new name or year, not one the sources have",()=>{const known=C.knownWords(["I study repair at UC Berkeley.","Mellon Dissertation Fellowship, 2024"]);
 assert.deepEqual(C.newFacts("As a Mellon fellow since 2024 at Berkeley, I won the Guggenheim in 2019.",known),["Guggenheim","2019"]);
 const w=C.extraWarnings(seg("","I won the Guggenheim in 2019."),"I study repair.",[],[],[],known);assert(w.some(x=>/not in your CV or materials/.test(x)),w.join("|"));
 assert(!C.extraWarnings(seg("","I won the Guggenheim in 2019."),"I study repair.",[],[],[]).some(x=>/CV/.test(x)))});
t("1.12: CV entries are searched one entry at a time",()=>{const ps=C.chunk({id:"cv",name:"My CV",type:"cv",text:"PhD candidate, Rhetoric (2021)\n\nBA, English (2016)\n\nMellon Fellowship (2024)"});assert.equal(ps.length,3)});
t("1.12: eligibility keeps only listed rules and marks an unsupported 'met' unclear",async()=>{const notes=[{kind:"eligibility",text:"Applicants must be doctoral candidates"},{kind:"eligibility",text:"Must be enrolled at a California university"}];const entries=[{kind:"education",year:"2021",text:"PhD candidate in Rhetoric, UC Berkeley"}];
 const r=await C.eligibilityCheck({entries,notes,log(){},ask:async()=>({text:JSON.stringify({items:[{rule:"Applicants must be doctoral candidates",status:"met",entry:"PhD candidate in Rhetoric, UC Berkeley",why:"candidate"},{rule:"Must be enrolled at a California university",status:"met",entry:"Enrolled at Stanford",why:"x"},{rule:"Must be under 30",status:"possible mismatch",entry:"",why:"invented rule"}]})})});
 assert.deepEqual(r.items.map(x=>x.status),["met","unclear"])});
// 1.13: Draft answers
t("1.13: a form splits at numbers and reads word limits",()=>{const qs=C.parseForm("1. Describe your research project and its significance (500 words).\nInclude methods.\n2. Why are you applying to this fellowship? 200-300 words\n3) Anything else we should know?");
 assert.equal(qs.length,3);assert.equal(qs[0].max,"500");assert(/Include methods/.test(qs[0].instructions));assert.equal(qs[1].min,"200");assert.equal(qs[1].max,"300");assert.equal(qs[2].max,"")});
t("1.13: a form with no numbers splits at blank lines",()=>{assert.equal(C.parseForm("Tell us about your research plan.\n\nWhat is your career goal? (150 words)").length,2)});
t("1.13: used sentences are copied exactly, unknown numbers dropped, sources checked",()=>{const ps=[{name:"Seminar paper",text:"I listen to repair. The logs record labor."},{name:"Project notes",text:"Keepers wrote daily."}];
 const b=C.buildAnswer([{use:"1.2"},{write:"This matters because",source:[]},{use:"2.1"},{use:"9.9"},{write:"Their records show a working life that no archive kept until now, in detail.",source:["2","7"]},{write:"A long new claim with no source at all given by Claude here.",source:[]}],ps,"");
 assert.equal(b.pieces[0].text,"The logs record labor.");assert.equal(b.pieces[0].owner,"reused");assert.deepEqual(b.unknown,["9.9","7"]);
 assert.equal(b.pieces[3].src,"Project notes");assert(!b.pieces[1].noSource&&b.pieces[4].noSource);assert(b.mineShare>0&&b.mineShare<50)});
t("1.13: draftAnswer proposes one piece per change, tagged mine or Claude's",async()=>{const docs=[{id:"d1",name:"Seminar paper",type:"paper",text:"Lighthouse keepers wrote logs every night. The logs record weather and repairs."}];
 let n=0;const r=await C.draftAnswer({section:{title:"Research",instructions:"Describe how lighthouse logs record labor.",min:"",max:"",terms:[],claims:[],qa:[{q:"x",a:"I read the logs as labor history."}]},draft:"",docs,bib:[],log(){},ask:async(p)=>{n++;return /Choose up to 4|Choose up to/.test(p)&&n===1?{text:'{"passages":[1]}'}:{text:JSON.stringify({pieces:[{use:"1.1"},{write:"I read them closely,",source:["2"]},{use:"2.1"}]})}}});
 assert.equal(r.type,"draft");assert.deepEqual(r.segs.map(g=>g.owner),["reused","ai","reused"]);assert(/I read the logs as labor history\./.test(r.text));assert.equal(r.segs[1].src,"My interview answer")});
// 1.14: Library and reuse plan
const PAD=(w)=>(" "+w+" filled the pages with notes about the lamp, the weather, the passing ships, and the repairs made each night.").repeat(5);
const LIBDOCS=[{id:"a",name:"Old Mellon app",date:"2023",type:"paper",text:"My dissertation studies lighthouse keepers' logs."+PAD("Keepers")+"\n\nThis method lets me hear labor in the records. The Mellon Foundation supports this work."+PAD("Listeners")+"\n\nI grew up near the coast."+PAD("Neighbours")},{id:"b",name:"Old ACLS app",date:"2024",type:"paper",text:"I study the logs that lighthouse keepers wrote, as records of labor and weather."+PAD("Keepers")}];
t("1.14: library labels keep only quote-checked passages",async()=>{const r=await C.labelDoc({doc:LIBDOCS[0],log(){},ask:async()=>({text:JSON.stringify({labels:[{id:1,kind:"summary",topic:"keepers' logs",quote:"studies lighthouse keepers' logs"},{id:2,kind:"method",topic:"listening",quote:"an invented quote here"}]})})});
 assert.deepEqual(Object.keys(r.labels),["1"]);assert.equal(r.labels[1].kind,"summary");assert.equal(r.dropped.length,1)});
t("1.14: variants group the same kind across documents",()=>{const g=C.variants([{key:"a#1",docId:"a",kind:"summary",text:LIBDOCS[0].text.split("\n\n")[0]},{key:"b#1",docId:"b",kind:"summary",text:LIBDOCS[1].text},{key:"a#3",docId:"a",kind:"bio",text:"I grew up near the coast."}]);assert.deepEqual(g,[["a#1","b#1"]])});
t("1.14: back-references are flagged",()=>{assert(C.backRef("This method lets me hear labor."));assert(C.backRef("“These records matter.”"));assert(!C.backRef("Lighthouse logs record labor."))});
t("1.14: the plan keeps Claude's outline order, checks ids, uses a passage once, and shows context and leftovers",async()=>{
 const r=await C.reusePlan({section:{title:"Research",instructions:"Describe your project and your method.",min:"",max:"",terms:[],claims:[]},docs:LIBDOCS,lib:{labels:{},fav:["b#1"],retired:[],funded:[]},appName:"de Karman",log(){},
  ask:async()=>({text:JSON.stringify({points:[{point:"Project",asks:"Describe your project",passages:[{id:1,fit:"strong"},{id:4,fit:"strong"}]},{point:"Method",asks:"your approach to sources",passages:[{id:2,fit:"strong",adjust:"drop Mellon"},{id:1,fit:"strong"},{id:9}]},{point:"Impact",asks:"",passages:[]}]})})});
 assert.equal(r.type,"plan");assert.deepEqual(r.points.map(x=>x.point),["Project","Method","Impact"]);
 assert.deepEqual(r.points[0].picks.map(p=>p.key),["b#1","a#1"],"favourite wins the tie within strong fit");
 const m=r.points[1].picks;assert.equal(m.length,1);assert(m[0].backRef);assert(/Mellon Foundation/.test(m[0].leftovers.join()));assert(/lighthouse keepers/.test(m[0].prev));
 assert(r.points[0].fromQuestion&&!r.points[1].fromQuestion);assert.equal(r.points[2].picks.length,0);assert.equal(r.dropped.length,1)});
t("1.14: drafting from a plan sends only the chosen sentences, in outline order",async()=>{const plan={points:[{point:"Method",picks:[{use:true,docId:"a",name:"Old",sentences:["This method lets me hear labor.","The Mellon Foundation supports this work."],cut:[false,true]}]},{point:"Project",picks:[{use:true,docId:"b",name:"Old2",sentences:["I study the logs."]},{use:false,docId:"a",name:"x",sentences:["Not used."]}]},{point:"Impact",picks:[]}]};
 const pp=C.planPassages(plan);assert.deepEqual(pp.ps.map(x=>x.text),["This method lets me hear labor.","I study the logs."]);assert(/1\. Method \(passages 1\)\n2\. Project \(passages 2\)\n3\. Impact \(no passage/.test(pp.text));
 let prompt="";await C.draftAnswer({section:{title:"R",instructions:"Describe.",min:"",max:"",terms:[],claims:[]},draft:"",docs:[],bib:[],outline:plan,log(){},ask:async(p)=>{prompt=p;return{text:'{"pieces":[{"use":"1.1"},{"use":"2.1"}]}'}}});
 assert(/Follow their outline/.test(prompt)&&!/Mellon/.test(prompt)&&!/Not used/.test(prompt))});
t("1.15: a plan point that answers one of my points to keep counts as from the question",async()=>{
 const r=await C.reusePlan({section:{title:"R",instructions:"Describe your project.",min:"",max:"",terms:[],claims:["Repair is a form of listening"]},docs:LIBDOCS,lib:{},appName:"x",log(){},ask:async()=>({text:JSON.stringify({points:[{point:"Listening",asks:"Repair is a form of listening",passages:[{id:2,fit:"strong"}]},{point:"Other",asks:"an invented ask",passages:[]}]})})});
 assert(r.points[0].fromQuestion&&!r.points[1].fromQuestion)});
t("1.16: reviewer keeps checked quotes, flags invented ones, removes offered wording",async()=>{
 const text="Weather radio trained its listeners to hear risk as routine. I study the volunteers who kept the stations running after funding ended in 1994. Their labor is missing from official histories.";
 const r=await C.reviewDraft({section:{title:"S",instructions:"Describe your intellectual interests.",ctx:{notes:[{kind:"criteria",text:"Originality"}]}},text,log(){},ask:async()=>({text:JSON.stringify({criteria:[{asks:"Originality",addressed:"yes",score:4,quote:"Their labor is missing from official histories",why:"Clear gap."},{asks:"Future plans",addressed:"yes",score:9,quote:"I will finish in 2027",why:"Try \"I plan to complete the dissertation next year\" instead."}],strongest:{quote:"hear risk as routine",why:"Vivid."},weakest:{quote:"not in the draft at all",why:"x"},questions:["What archive?"],remember:"Radio volunteers."})})});
 assert(r.type==="review"&&r.criteria[0].addressed==="yes"&&r.criteria[1].addressed==="unverified"&&r.criteria[1].score===5);
 assert(r.criteria[1].why.includes("[wording removed]")&&r.removed===1&&r.strongest&&!r.weakest&&r.average===4.5)});
t("1.16: reviewer stops on a very short draft with no request",async()=>{let n=0;const r=await C.reviewDraft({section:{title:"S",instructions:"x"},text:"Too short.",log(){},ask:async()=>{n++;return{text:"{}"}}});assert(r.type==="ask"&&n===0)});
t("1.17: improvePart changes only the highlighted part",async()=>{
 const before="My first paragraph stays exactly as I wrote it here today. ",part="This part is clumsy and long and it goes on.",after=" The last sentence stays too, untouched by anyone at all.";
 const src=before+part+after,sec={title:"S",instructions:"x",min:"",max:"",terms:[],claims:[],parts:[{text:src,owner:"me"}]};
 const r=await C.improvePart({section:sec,start:before.length,end:before.length+part.length,focus:["clarity"],docs:[],bib:[],log(){},ask:async()=>({text:JSON.stringify({text:"This part is clumsy."})})});
 assert(r.type==="draft"&&r.text===before+"This part is clumsy."+after)});
t("1.17: improvePart sets aside an answer that rewrites a neighbour",async()=>{
 const before="My first paragraph stays exactly as I wrote it here today. ",part="This part is clumsy and long.",after=" The last sentence stays too, untouched by anyone at all.";
 const src=before+part+after,sec={title:"S",instructions:"x",min:"",max:"",terms:[],claims:[],parts:[{text:src,owner:"me"}]};
 const r=await C.improvePart({section:sec,start:before.length,end:before.length+part.length,focus:[],docs:[],bib:[],log(){},ask:async()=>({text:JSON.stringify({text:"This part is short. The last sentence stays too, untouched by anyone at all."})})});
 assert(r.type==="error")});
t("1.17: focus reaches the prompt; locatePart follows moved words and flags changed ones",async()=>{
 const src="Alpha beta gamma delta. Epsilon zeta eta theta.",sec={title:"S",instructions:"x",min:"",max:"",terms:[],claims:[],parts:[{text:src,owner:"me"}]};let pr="";
 await C.improvePart({section:sec,start:0,end:23,focus:["fit"],docs:[],bib:[],log(){},ask:async(p)=>{pr=p;return{text:JSON.stringify({text:"Alpha beta gamma."})}}});
 assert(pr.includes("Fit to the funder")&&!pr.includes("Clarity and concision")&&pr.includes("Keep the order"));
 const l=C.locatePart("New start. "+src,{text:"Epsilon zeta eta theta.",start:24});assert(l&&l.start===35);
 assert(C.locatePart(src,{text:"Epsilon zeta THETA."})===null)});
t("1.17: reviewPart keeps quotes from the part only",async()=>{
 const text="Weather radio trained its listeners to hear risk as routine. I study the volunteers who kept the stations running.";
 const r=await C.reviewPart({section:{title:"S",instructions:"x"},text,start:61,end:text.length,focus:["ideas"],log(){},ask:async()=>({text:JSON.stringify({comments:[{quote:"kept the stations running",about:"ideas",verdict:"attention",why:"Which stations?"},{quote:"hear risk as routine",about:"clarity",verdict:"works",why:"Outside the part."}],questions:["Which years?"]})})});
 assert(r.type==="partreview"&&r.comments[0].quote&&!r.comments[1].quote&&r.unquoted===1)});
t("1.18: the add preview is exactly what Add produces",()=>{
 const parts=[{text:"First paragraph here.\n\nSecond paragraph here.",owner:"me"}],added=[{text:"New words of mine.",owner:"reused"}];
 for(const after of [0,1,2]){const pv=C.previewInsert(JSON.parse(JSON.stringify(parts)),after,added),r=C.insertParts(parts,after,added);
  assert(pv.text===C.sourceText(r.parts)&&pv.text.slice(pv.start,pv.end)==="New words of mine.")}});
t("1.18: the part preview span covers exactly the new part",async()=>{
 const before="Keep this opening sentence as it is. ",part="Fix this clumsy and long part please.",after=" And keep this ending.";
 const src=before+part+after,sec={title:"S",instructions:"x",min:"",max:"",terms:[],claims:[],parts:[{text:src,owner:"me"}]};
 const r=await C.improvePart({section:sec,start:before.length,end:before.length+part.length,focus:[],docs:[],bib:[],log(){},ask:async()=>({text:JSON.stringify({text:"Fix this part."})})});
 const sp=C.partSpan(src,before.length,before.length+part.length,r.text);
 assert(r.text.slice(sp.start,sp.end)==="Fix this part."&&r.text.slice(0,sp.start)===before&&r.text.slice(sp.end)===after)});
t("1.19: length targets are read from the note",()=>{
 const L=(n)=>C.lengthTarget(n,80);
 assert(L("cut this to about 40 words").kind==="about"&&L("cut this to about 40 words").n===40);
 assert(L("keep it under 60 words").kind==="under"&&L("no more than 60 words").n===60);
 assert(L("make it half as long").n===40&&L("a third shorter").n===53&&L("two sentences").kind==="sentences"&&L("two sentences").n===2);
 assert(L("make it clearer")===null);
 assert(C.checkLength({kind:"about",n:40,label:""},"w ".repeat(46).trim()).ok==="close"&&C.checkLength({kind:"under",n:20,label:""},"w ".repeat(19).trim()).ok==="met"&&C.checkLength({kind:"about",n:40,label:""},"w ".repeat(60).trim()).ok==="missed")});
t("1.19: the note and passages reach the prompt; sources checked; unsourced and missing found",async()=>{
 const before="Weather radio trained its listeners to hear risk as routine. ",part="My method is listening to recordings.",after=" The fellowship year matters.";
 const src=before+part+after,sec={title:"S",instructions:"x",min:"",max:"",terms:[],claims:[],parts:[{text:src,owner:"me"}]};let pr="";
 const ps=[{name:"Project notes",text:"I compare recordings from three coastal stations beside their repair logs."}];
 const r=await C.improvePart({section:sec,start:before.length,end:before.length+part.length,focus:[],note:"Expand the method to about 30 words.",passages:ps,docs:[],bib:[],log(){},ask:async(p)=>{pr=p;return{text:JSON.stringify({text:"My method is listening: I compare recordings from three coastal stations beside their repair logs. The archive holds eleven thousand hours of tape from forgotten lighthouse keepers everywhere. [MISSING: where the logs are held]",sources:[{added:"I compare recordings from three coastal stations beside their repair logs",from:"P1"},{added:"invented words",from:"P9"}]})}}});
 assert(pr.includes("<text>\nMy method is listening to recordings.\n</text>")&&pr.includes("The draft after the part")&&pr.includes("Expand the method")&&pr.includes("<passage id=\"P1\"")&&pr.includes("about 30 words")&&pr.includes("never take facts from the request"));
 assert(r.type==="draft"&&r.sources.length===1&&r.sources[0].from==="Project notes"&&r.unsourced.length===1&&r.missing[0]==="where the logs are held"&&r.length&&r.length.asked==="about 30 words")});
t("1.19: the note reaches the part reviewer; without a note the prompt is as in 1.17",async()=>{
 const text="Weather radio trained its listeners to hear risk as routine. I study the volunteers who kept the stations running.";let a="",b="";
 await C.reviewPart({section:{title:"S",instructions:"x"},text,start:61,end:text.length,focus:[],note:"Is this convincing to a historian?",log(){},ask:async(p)=>{a=p;return{text:'{"comments":[],"questions":[]}'}}});
 await C.reviewPart({section:{title:"S",instructions:"x"},text,start:61,end:text.length,focus:["ideas"],log(){},ask:async(p)=>{b=p;return{text:'{"comments":[],"questions":[]}'}}});
 assert(a.includes("convincing to a historian")&&!b.includes("<request>")&&b.includes("What the applicant wants you to look at"))});
t("Trace A (information only): is the copied claims-list sentence counted as new?",()=>{
 const out="Ambient alarm is a temporal condition, not an object: the moment repeated warning stops interrupting daily life and becomes its texture.";
 console.log("  Trace A sentence new:",C.newSentences(out,trace).length===1)});
(async()=>{for(const j of jobs)await j();console.log(`${n}/${jobs.length} added checks passed`)})();
