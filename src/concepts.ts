/** Illustrative concepts only: these diagrams do not represent measured results. */
export function renderConcept(slug: string): string {
  const concepts: Record<
    string,
    { label: string; action: string; drawing: string; explanation: string }
  > = {
    sessionshift: {
      action: "What changes after a cart addition?",
      label: "A shopping session changing direction",
      drawing: `<path class="concept-line" d="M58 114 H142 C180 114 180 60 220 60 H286"/><path class="concept-line concept-line-muted" d="M142 114 C180 114 180 165 220 165 H286"/>
        <circle class="concept-node" cx="58" cy="114" r="8"/><circle class="concept-node" cx="142" cy="114" r="8"/><circle class="concept-node focus" cx="286" cy="60" r="8"/><circle class="concept-node concept-node-muted" cx="286" cy="165" r="8"/>
        <text x="58" y="145" text-anchor="middle">click</text><text x="142" y="145" text-anchor="middle">click</text><text x="306" y="64">cart</text><text x="306" y="169">prior intent</text>
        <text class="concept-small" x="34" y="30">SESSION HISTORY</text><text class="concept-small" x="306" y="36">NEW INTENT</text>`,
      explanation:
        "Imagine browsing running shoes, then adding a tent to your cart. Would the next few suggestions still be shoes? I want to compare how quickly each model picks up the new interest.",
    },
    recut: {
      action: "Trace segment B to its source",
      label: "An edit traced back to source clips",
      drawing: `<text class="concept-small" x="32" y="31">SOURCE CLIPS</text><rect class="concept-box" x="32" y="45" width="94" height="48"/><rect class="concept-box focus" x="161" y="45" width="94" height="48"/><rect class="concept-box" x="290" y="45" width="94" height="48"/>
        <text x="79" y="74" text-anchor="middle">clip A</text><text x="208" y="74" text-anchor="middle">clip B</text><text x="337" y="74" text-anchor="middle">clip C</text>
        <path class="concept-line" d="M79 94 V121 H99 V149 M337 94 V121 H315 V149"/>
        <path class="concept-line focus" d="M208 94 V157"/><text class="concept-small" x="32" y="145">EDIT</text><rect class="concept-segment" x="32" y="157" width="130" height="26"/><rect class="concept-segment concept-segment-alt" x="164" y="157" width="87" height="26"/><rect class="concept-segment" x="253" y="157" width="131" height="26"/>
        <text x="97" y="175" text-anchor="middle">A</text><text x="207" y="175" text-anchor="middle">B</text><text x="318" y="175" text-anchor="middle">C</text>`,
      explanation:
        "The yellow segment comes from clip B. If the editor doubled its speed, two seconds in the edit would cover four seconds in the source. I want ReCut to find those original timestamps.",
    },
    aftermath: {
      action: "How would I test both causes?",
      label: "Two possible explanations for a session mismatch",
      drawing: `<text class="concept-small" x="32" y="31">SESSIONSHIFT INVESTIGATION</text><rect class="concept-box" x="32" y="54" width="115" height="56"/><text x="89" y="78" text-anchor="middle">observed</text><text x="89" y="96" text-anchor="middle">mismatch</text>
        <path class="concept-line" d="M147 82 H184 C202 82 202 61 220 61 H247 M184 82 C202 82 202 151 220 151 H247"/>
        <rect class="concept-box focus" x="247" y="36" width="137" height="51"/><rect class="concept-box focus" x="247" y="126" width="137" height="51"/>
        <text x="315" y="66" text-anchor="middle">missing events?</text><text x="315" y="156" text-anchor="middle">stale index?</text>
        <text class="concept-small" x="32" y="190">FOLLOW THE EVIDENCE</text>`,
      explanation:
        "I’d check whether the cart event reached the database. If it did, I’d compare its timestamp with the last index refresh. That would help distinguish a missing event from a delayed update.",
    },
  };
  if (!Object.hasOwn(concepts, slug)) return "";
  const concept = concepts[slug];
  return `<figure class="project-concept"><svg class="project-concept__drawing" viewBox="0 0 416 210" role="img" aria-label="${concept.label}">${concept.drawing}</svg><figcaption><span class="project-concept__caption">Concept sketch</span><details class="project-concept__details"><summary>${concept.action}</summary><p>${concept.explanation}</p></details></figcaption></figure>`;
}
