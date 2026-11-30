export interface Auditable {
    id: number;
    createdDate: string;
    createdBy: string;
    lastModifiedDate: string;
    lastModifiedBy: string;
    internalNotes: string | null;
    generalNotes: string | null;
}

export interface ContactForm {
    name: string | null,
    appellation: string | null,
    email: string | null,
    subject: string | null,
    message: string | null
}


export interface CopyrightStatusDTO extends Auditable {
    id: number;
    value: string;
    description: string | null;
}
export interface CopyrightStatusPreviewDTO {
    id: number;
    value: string;
}


export interface FileDTO extends Auditable {
    originalFilename: string;
    filename: string;
}

export interface FullTextDTO extends Auditable {
    photopoem: PhotoPoemPreviewDTO;
    fullText: string;
}

export interface FullTextSearchResult {
    photopoemId: number;
    photopoemTitle: string;
    queryResult: string;
}

export interface GeneralSearchResult {
    id: number;
    title: string;
    type: string;
}

export interface LanguageDTO extends Auditable {
    name: string;
    isoDesignation: string;
}
export interface LanguagePreviewDTO {
    id: number;
    name: string;
}

export interface PersonDTO extends Auditable {
    firstName: string | null;
    lastName: string | null;
    studioName: string | null;
    fullName: string | null;
    pseudonyms: string[] | [];
    birthYear: number | null;
    deathYear: number | null;
    sex: "weiblich" | "männlich" | null;
    gndId: string | null;
    notes: string | null;
    image: FileDTO | null;
}
export interface IDSliceDTO{
    previous: number;
    current: number;
    next: number;
}

export interface PersonPreviewDTO {
    id: number;
    firstName: string | null;
    lastName: string | null;
    studioName: string | null;
    pseudonyms: [string] | [];
    gndId: string | null;
}
export interface PersonPageable extends Pageable {
    name?: string;
    'studio-name'?: string;
    pseudonym?: string;
    'gnd-id'?: string;
    'birth-year'?: number | null;
    'birth-year-from'?: number | null;
    'birth-year-to'?: number | null;
    'death-year'?: number | null;
    'death-year-from'?: number | null;
    'death-year-to'?: number | null;
    sex?: 'männlich' | 'weiblich' | null;
}
/**
 * Pagination, sorting and optional filters for publication medium requests (flat and paginated view).
 * - `query` matches title, subtitle or "title subtitle" combined.
 * - `title` and `subtitle` filter the fields separately; all filters are combined with AND.
 */
export interface PubMediumPageable extends Pageable {
    query?: string;
    title?: string;
    subtitle?: string;
    'pubplace-id'?: number | null;
    pubplace?: string;
    'publisher-id'?: number | null;
    publisher?: string;
    'publication-rhythm-id'?: number | null;
    'publication-rhythm'?: string;
    'editorial-office'?: string;
    'start-year'?: number | null;
    'end-year'?: number | null;
    'amount-volumes'?: number | null;
    'amount-issues'?: number | null;
    'zdb-id'?: string;
}
export enum ContributionRole {
    AUTHOR = "AUTHOR",
    PHOTOGRAPHER = "PHOTOGRAPHER",
    PARTICIPANT = "PARTICIPANT",
    OTHER = "OTHER",
}
export interface ContributionDTO {
    id: number;
    role: ContributionRole;
    contributor: PersonPreviewDTO;
    pseudonym: string;
}

export interface PhotoPoemDTO extends Auditable {
    title: string | null;
    subtitle: string | null;
    altTitle: string | null;
    series: string | null;
    volume: number | null;
    issue: number | null;
    pageNumber: string | null;
    manifestPageNumber: number | null;
    pageCount: number | null;
    pictureCount: string | null;
    publicationDate: string | null;
    publicationMedium: PubMediumPreviewDTO | null;
    foundIn: LocationPreviewDTO[] | [];
    authors: PersonPreviewDTO[] | [];
    photographers: PersonPreviewDTO[] | [];
    depictedPeople: PersonPreviewDTO[] | [];
    otherContributors: PersonPreviewDTO[] | [];
    contributions: ContributionDTO[] | [];
    themes: KeywordPreviewDTO[] | [];
    imageMotifs: KeywordPreviewDTO[] | [];
    form: string | null;
    link: string | null;
    iiifManifest: string | null;
    images: FileDTO[] | [];
    imagesVisible: AccessLevel;
    copyrightStatusImage: CopyrightStatusPreviewDTO | null;
    copyrightStatusText: CopyrightStatusPreviewDTO | null;
    languages: LanguagePreviewDTO[] | [];
}

export interface PhotoPoemPreviewDTO {
    id: number;
    title: string | null;
    altTitle: string | null;
    publicationDate: string | null;
    images?: FileDTO[] | [];
    imagesVisible?: AccessLevel;
}

export interface PhotopoemSelectionDTO {
    id: number;
    photopoemId: number;
    type: "HIGHLIGHT" | "CAROUSEL";
    carouselPosition: number | null;
}

export interface PhotopoemSelectionConfigurationRequest {
    highlightId: number;
    carouselIds: number[];
    expectedSelections: PhotopoemSelectionDTO[];
}
enum DepictedRole {
    DEPICTED = "DEPICTED"
}
export type PersonRole  = ContributionRole | DepictedRole;

export interface PhotoPoemPublicationDateDTO{
    id: number;
    title: string | null;
    publicationDate: string | null;
    role?: PersonRole;
}

export interface PlaceDTO extends Auditable {
    name: string;
    description: string | null;
    latitude: number | null;
    longitude: number | null
}

export interface PlacePreviewDTO {
    id: number;
    name: string;
}

export interface PubMediumPreviewDTO {
    id: number;
    title: string;
}
export interface LocationDTO extends Auditable {
    name: string;
    description: string;
}

export interface LocationPreviewDTO {
    id: number;
    name: string;
}

export interface PubMediumDTO extends Auditable {
    title: string;
    subtitle: string | null;
    publicationPlaces: PlacePreviewDTO[] | [];
    publisher: PublisherPreviewDTO | null;
    pubRhythms: PubRhythmPreviewDTO[] | [];
    editorialOffice: string | null;
    startYear: string | null;
    endYear: string | null;
    amountVolumes: number | null;
    amountIssues: number | null;
    zdbId: string | null;
    notes: string | null;
}

export interface PublisherDTO extends Auditable {
    name: string | null;
    description: string | null;
}

export interface PublisherPreviewDTO {
    id: number;
    name: string | null;
}

export interface PubRhythmDTO extends Auditable {
    value: string | null;
    description: string | null;
}

export interface PubRhythmPreviewDTO {
    id: number
    value: string | null;
}

export interface KeywordDTO extends Auditable {
    value: string;
    gndId: string | null;
}
export interface KeywordPreviewDTO {
    id: number;
    value: string;
    gndId: string | null;
}
/** Pagination, sorting and optional filters for keyword requests (flat and paginated view). */
export interface KeywordPageable extends Pageable {
    value?: string;
    'gnd-id'?: string;
}

/**
 * This interface represents a suggestion object for a GND entry.
 * @param gndId - The unique identifier for the GND entry.
 * @param preferredName - The preferred name associated with the GND entry.
 * @param exactMatch - A boolean indicating whether the suggestion is an exact match.
 */
export interface GndSuggestionDTO {
    gndId: string;
    preferredName: string;
    exactMatch: boolean;
}

export interface PlacePageable extends Pageable {
    name?: string;
}

export interface PublisherPageable extends Pageable {
    name?: string;
}

/**
 * Defines the access levels
 * - PUBLIC: Visible to everyone.
 * - INTERNAL: Only visible to authenticated users.
 * - RESTRICTED: Only visible to users with specific permissions.
 */
export enum AccessLevel {
    PUBLIC = "PUBLIC",
    INTERNAL = "INTERNAL",
    RESTRICTED = "RESTRICTED"
}

// Visualizations area

/**
 * Describes a single datapoint used for visualizations, containing a keyword, its GND ID, and the count of occurrences.
 */
export interface KeywordCountDTO {
    keyword: string;
    gndId: string;
    id: number;
    count: number;
}

export interface PersonMetricsDTO {
    photopoems: number;
    pubMedia: number;
    keywords: number;
    authorsWorkedWith: number;
    photographersWorkedWith: number;
}

export interface PubMediumMetricsDTO {
    photopoems: number;
    keywords: number;
    authors: number;
    photographers: number;
    depictedPeople: number;
}

export interface PlaceMetricsDTO {
    pubMedia: number;
    photopoems: number;
    keywords: number;
    authors: number;
    photographers: number;
    depictedPeople: number;
}
export interface GraphDTO{
    nodes: Record<string,string>; // id -> name
    edges: Record<string,Array<number>>; // id -> targets
}

/**
 * Describes a `Page` object returned after calling an endpoint with `Pageable` parameters
 */
export interface Page<T> {
    content: T[];
    pageable: {
        pageNumber: number;
        pageSize: number;
        sort: {
            empty: boolean;
            unsorted: boolean;
            sorted: boolean;
        };
        offset: number;
        unpaged: boolean;
        pages: boolean;
    };
    last: boolean;
    totalPages: number;
    totalElements: number;
    size: number;
    number: number;
    sort: {
        empty: boolean;
        unsorted: boolean;
        sorted: boolean;
    };
    numberOfElements: number;
    first: boolean;
    empty: boolean;
}

/**
 * Describes pagination and sorting parameters used for paged API requests.
 * Compatible with Spring Data Pageable query parameters:
 * - `page`: Zero-based page index to retrieve.
 * - `size`: Maximum number of elements per page.
 * - `sort`: Sorting criteria in the format `property,direction`
 *   (e.g. `title,asc` or `publicationDate,desc`). Multiple sort criteria
 *   can be provided as an array.
 */
export interface Pageable {
    page?: number;
    size?: number;
    sort?: string | string[];
}

/**
 * Describes pagination, sorting, and filtering parameters for paged photopoem API requests.
 * Extends Spring Data Pageable query parameters with optional filters specific to photopoems.
 * All filter parameters are combined as query parameters and restrict the returned results.
 * Filter parameters:
 * - Text fields (`title`, `subtitle`, `alt-title`, `series`) filter by corresponding metadata values.
 * - Numeric identifiers (`*-id`) filter by related entities such as authors, publication media,
 *   themes, image motifs, or copyright holders.
 * - `volume` and `issue` filter by publication information.
 * - `publication-date` filters by the publication date of the photopoem.
 */
export interface PhotopoemPageable extends Pageable {
    title?: string;
    subtitle?: string;
    'alt-title'?: string;
    series?: string;
    volume?: number;
    issue?: number;
    'publication-date'?: string;
    'pubmedium-id'?: number;
    pubmedium?: string;
    'pubplace-id'?: number;
    'location-id'?: number;
    'author-id'?: number;
    author?: string;
    'photographer-id'?: number;
    photographer?: string;
    'depicted-person-id'?: number;
    'depicted-person'?: string;
    'participant-id'?: number;
    participant?: string;
    'other-contributor-id'?: number;
    'other-contributor'?: string;
    'theme-id'?: number;
    theme?: string;
    'image-motif-id'?: number;
    'image-motif'?: string;
    'copyright-status-image-id'?: number;
    'copyright-status-image'?: string;
    'copyright-status-text-id'?: number;
    'copyright-status-text'?: string;
    'language-id'?: number;
    language?: string;
    imagesVisible?: AccessLevel;
}
