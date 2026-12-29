export type Report = {
  slug: string
  city: string
  name: string
  title: string
  summary: string
  reviewed: string
  stage: string
  team: string
  scope: string
  timing: string
  trades: { name: string, note: string, question: string }[]
  sources: { label: string, url: string }[]
}

export const reports: Report[] = [
  {
    slug: 'toronto-cosburn-station',
    city: 'Toronto',
    name: 'Cosburn Station',
    title: 'Cosburn Station Construction in Toronto | Ontario Line',
    summary: 'Metrolinx plans to build the station walls before crews dig out the station box. That sequence matters for concrete deliveries and spoil haulage.',
    reviewed: '2026-12-29',
    stage: 'Foundation work',
    team: 'Pape North Connect',
    scope: 'Cosburn is one of two underground stations in the Ontario Line’s Pape Tunnel contract. Metrolinx signed the agreement with Pape North Connect in August 2026. The work notice for Cosburn describes a hydromill cutting the perimeter for reinforced concrete walls. Those walls will hold back soil and groundwater during excavation.',
    timing: 'The wall notice covers August 10, 2026 through June 30, 2027. Watch for a separate excavation notice before reserving trucks. The wall schedule alone doesn’t tell you when bulk material will start leaving the site.',
    trades: [
      {
        name: 'Concrete supply',
        note: 'Panel pours can require several loads in sequence. Ask about truck staging before you commit to a delivery interval on a street that still carries two-way traffic.',
        question: 'Who books the concrete for each wall panel, and where can a second truck wait if a pour runs long?',
      },
      {
        name: 'Excavation and haulage',
        note: 'Material from the wall operation and soil from the station excavation may have different destinations. Price each trip against a confirmed receiving site.',
        question: 'Will the excavation team buy hauling separately from the wall work, and who confirms the disposal location?',
      },
    ],
    sources: [
      { label: 'Metrolinx · Cosburn work schedule', url: 'https://www.metrolinx.com/en/projects-and-programs/ontario-line/notices/cosburn-station-construction-update' },
      { label: 'Infrastructure Ontario · Pape Tunnel contract', url: 'https://www.infrastructureontario.ca/en/news-and-media/news/ontario-line-pape-tunnel-and-underground-stations/contract-awarded-for-ontario-line-pape-tunnel-and-underground-stations/' },
    ],
  },
  {
    slug: 'ottawa-civic-campus',
    city: 'Ottawa',
    name: 'Civic Campus redevelopment',
    title: 'Ottawa Hospital Civic Campus Construction | Bayline',
    summary: 'The new Civic campus has two timelines worth tracking. Site preparation can move ahead while the hospital team works through the main building design.',
    reviewed: '2026-12-29',
    stage: 'Site preparation and design',
    team: 'The Ottawa Hospital Build Partners',
    scope: 'The Ottawa Hospital reports road and utility work on and around the future hospital site. Infrastructure Ontario identifies PCL and EllisDon as the construction joint venture on the development team. The hospital plan includes individual patient rooms with private bathrooms and a trauma centre.',
    timing: 'The February 2024 agreement covers development of the project. For site work, check the hospital’s progress updates for the next change to road access. For interior work, look for a building agreement and drawings that identify which rooms use the same layout before pricing repeated units.',
    trades: [
      {
        name: 'Underground services',
        note: 'Separate the work on public roads from the services inside the campus. The same utility can cross a contract boundary at the property line.',
        question: 'Which contractor handles the connection from the road to the building, and where does the site servicing contract end?',
      },
      {
        name: 'Plumbing and fixtures',
        note: 'A repeatable bathroom layout can change how much work a shop can prefabricate. Start with one room and check how many variants the design team expects.',
        question: 'When will the team review a typical patient bathroom, and who evaluates fixture samples for that review?',
      },
    ],
    sources: [
      { label: 'The Ottawa Hospital · Campus progress', url: 'https://www.ottawahospital.on.ca/en/who-we-are/new-campus-development/progress' },
      { label: 'Infrastructure Ontario · Project scope and status', url: 'https://www.infrastructureontario.ca/en/what-we-do/projectssearch/the-ottawa-hospital--civic-campus-redevelopment-project/' },
      { label: 'Infrastructure Ontario · Development team', url: 'https://www.infrastructureontario.ca/en/news-and-media/news/the-ottawa-hospital--civic-campus-redevelopment-project/development-phase-begins-for-the-ottawa-hospital-civic-campus-redevelopment-project/' },
    ],
  },
  {
    slug: 'hamilton-lrt-queenston-road',
    city: 'Hamilton',
    name: 'Hamilton LRT on Queenston Road',
    title: 'Hamilton LRT Construction on Queenston Road | Bayline',
    summary: 'Utility checks along Queenston Road give civil crews a specific stretch of the Hamilton LRT corridor to follow as designs move toward relocation work.',
    reviewed: '2026-12-29',
    stage: 'Utility investigations',
    team: 'Hamilton Transit Alliance',
    scope: 'Metrolinx selected the Aecon-led Hamilton Transit Alliance for the first major LRT work package. It includes moving utilities, rebuilding roads and upgrading sidewalks. On Queenston Road, a separate Metrolinx notice mapped utility checks from Adair Avenue east to Centennial Parkway.',
    timing: 'The investigation window ran from November 30 to December 18, 2026. Those dates have passed. Look for a new notice naming a utility relocation or a specific lane closure before estimating crew days. The investigation notice does not establish which services will move.',
    trades: [
      {
        name: 'Vacuum excavation',
        note: 'An investigation can help a designer locate a crossing. A relocation crew may need to expose that same crossing again before digging.',
        question: 'Which crossings need another exposure before relocation, and will the utility owner or the civil contractor book the truck?',
      },
      {
        name: 'Traffic control and paving',
        note: 'Short lane closures can mean several visits for signs and temporary patches. Price those visits separately from permanent resurfacing.',
        question: 'Will the same crew restore each opening after the utility move, or will a paving contractor return for the whole block?',
      },
    ],
    sources: [
      { label: 'Metrolinx · Queenston Road work limits', url: 'https://www.metrolinx.com/en/projects-and-programs/hamilton-lrt/notices/hamilton-lrt-utility-investigations-queenston-road-adair-ave-to-centennial-pkwy' },
      { label: 'Metrolinx · Hamilton LRT contract award', url: 'https://www.metrolinx.com/en/news/major-hamilton-lrt-contract-awarded' },
    ],
  },
  {
    slug: 'london-wellington-gateway',
    city: 'London',
    name: 'Wellington Gateway Phase 2B',
    title: 'Wellington Gateway Construction in London, Ontario | Bayline',
    summary: 'The City of London plans to shift work south along Wellington Road in stages. For crews quoting materials or restoration, the nearest intersection matters.',
    reviewed: '2026-12-29',
    stage: 'Road and transit construction',
    team: 'City of London',
    scope: 'Phase 2B runs from Watson Street to just south of Base Line Road East. London plans to widen the road, put transit lanes in the centre, add stations and replace underground infrastructure. The city also plans to keep access open to Victoria Hospital and nearby properties.',
    timing: 'The city expects crews to focus north of Whetter Avenue through 2027 before moving south. Its schedule extends through 2029, with some restoration in 2030. Confirm the active block each time the city publishes a traffic change.',
    trades: [
      {
        name: 'Aggregates and trucking',
        note: 'A delivery for an underground repair can have a different entry point from a load of road base delivered to the same block later. Confirm the approach before estimating round trips.',
        question: 'Which entrance will trucks use for the next block north of Whetter, and what delivery windows keep hospital access clear?',
      },
      {
        name: 'Concrete and restoration',
        note: 'Temporary pedestrian routes can affect how crews schedule curb and sidewalk pours. Separate short returns to reopen entrances from final corridor restoration.',
        question: 'Who releases each driveway for reinstatement, and which sections will wait for the final restoration contract?',
      },
    ],
    sources: [
      { label: 'City of London · Phase 2B staging and access', url: 'https://getinvolved.london.ca/wellingtongateway' },
    ],
  },
  {
    slug: 'mississauga-peter-gilgan-hospital',
    city: 'Mississauga',
    name: 'Peter Gilgan Mississauga Hospital',
    title: 'Peter Gilgan Mississauga Hospital Construction | Bayline',
    summary: 'A new hospital will replace the existing Mississauga facility. Suppliers should separate work for the building from equipment that the hospital may buy directly.',
    reviewed: '2026-12-29',
    stage: 'Main contract awarded',
    team: 'ED+PCL Healthcare Partners',
    scope: 'Infrastructure Ontario lists a July 2025 contract award for the Peter Gilgan Mississauga Hospital and Shah Family Hospital for Women and Children. EllisDon and PCL form the construction joint venture. The plans include a clinical laboratory, a pharmacy, diagnostic imaging rooms and a parking structure.',
    timing: 'The main contract has a named team. Before preparing a quote, find out which packages that team has already placed. For deliveries, check Trillium Health Partners’ site updates and confirm the contractor entrance separately from patient access.',
    trades: [
      {
        name: 'Electrical and controls',
        note: 'Imaging equipment may arrive with its own vendor. Establish who supplies the connections between the building systems and the equipment before pricing either side.',
        question: 'Who issues the equipment connection schedule, and which controls will the imaging vendor provide?',
      },
      {
        name: 'Laboratory casework',
        note: 'Fixed benches, mobile cabinets and specialist equipment may follow different purchase orders. Ask for a room list that distinguishes them.',
        question: 'Does the construction team buy the fixed laboratory benches, and when will it review shop drawings and finish samples?',
      },
    ],
    sources: [
      { label: 'Infrastructure Ontario · Hospital contract and team', url: 'https://www.infrastructureontario.ca/en/what-we-do/projectssearch/trillium-health-partners-broader-redevelopment-the-peter-gilgan-mississauga-hospital/' },
      { label: 'Trillium Health Partners · Site updates', url: 'https://trilliumhealthworks.ca/construction-updates.html' },
    ],
  },
]

export const reportPath = (report: Report) => '/projects/' + report.slug
