// Violation categories are fixed, so they're hard-coded here.
// Sources come from the /api/sources endpoint; this file only supplies nicer display names.

export const CATEGORIES = [
    { value: 'immigration_and_deportations', label: 'Immigration and Deportations' },
    { value: 'erasure_and_censorship', label: 'Erasure and Censorship' },
    { value: 'institutional_crackdowns', label: 'Institutional Crackdowns' },
    { value: 'individual_rights_and_freedoms', label: 'Individual Rights and Freedoms' },
    { value: 'judicial_agency', label: 'Judicial Agency' },
    { value: 'judicial_crackdown', label: 'Judicial Crackdown' },
    { value: 'targeting_civil_society_attacks', label: 'Targeting Civil Society' },
    { value: 'civil_society_resistance', label: 'Civil Society Resistance' },
    /*{ value: 'violence', label: 'Violence' },*/
    { value: 'foreign_policy', label: 'Foreign Policy' },
];

export function categoryLabel(value) {
    return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

// source_name in the DB -> name shown to users.
// Any source not listed here falls back to its raw source_name.
// This should be a function because what happens when new sources get aded to the DB?
const SOURCE_LABELS = {
    politico: 'Politico',
    wsj: 'Wall Street Journal',
    nytimes: 'New York Times',
    apnews: 'AP News',
    usatoday: 'USA Today',
    washingtonpost: 'Washington Post',
    wapo: 'Washington Post (wapo.st)', // short links, stored separately in the DB
    whitehouse: 'White House',
    cbsnews: 'CBS News',
    reuters: 'Reuters',
    npr: 'NPR',
    bbc: 'BBC',
    go: 'ABC News', // abcnews.go.com
    zeteo: 'Zeteo',
    cnn: 'CNN',
    theguardian: 'The Guardian',
    democracydocket: 'Democracy Docket',
    wethebuilders: 'We The Builders',
    nbcnews: 'NBC News',
    courthousenews: 'Courthouse News',
    pbs: 'PBS',
    axios: 'Axios',
};

const VIOLATION_LABELS = {
    immigration_and_deportations: "Immigrations and Deportations",
        erasure_and_censorship: 'Erasure and Censorship',
        institutional_crackdowns: 'Institutional Crackdowns',
        individual_rights_and_freedoms: 'Individual rights and Freedoms',
        judicial_agency: 'Judicial Agency',
        judicial_crackdown: 'Judicial Crackdown',
        targeting_civil_society_attacks: 'Targeting Civil Society Attacks',
        civil_society_resistance: 'Civil Society Resistance',
        violence: 'Violence',
        foreign_policy: 'Foreign Policy',
};

export function sourceLabel(value) {
    return SOURCE_LABELS[value] ?? value;
}

export function violationLabels(categories){
    const formatted_categories = [];
    for (const category of categories){
        formatted_categories.push(VIOLATION_LABELS[category] ?? category)
    }
    return formatted_categories;
}
