export type Location = {
    city?: string;
    region?: string;
    country?: string;
};

export type Person = {
    id: string;
    firstName: string;
    middleName?: string;
    lastName?: string;
    birthDate?: string;
    deathDate?: string;
    isDeceased: boolean;
    gender?: "female" | "male" | "nonbinary" | "other" | "unknown";
    location?: Location;
    biography?: string;
    photoUrl?: string;
};

export type Partnership = {
    id: string;
    person1Id: string;
    person2Id: string;
    startDate?: string;
    endDate?: string;
    status?: "married" | "divorced" | "separated" | "unmarried";
};

export type ParentChildRelationship = {
    id: string;
    parentId: string;
    childId: string;
    type?: "biological" | "adoptive" | "foster" | "step";
};

export type FamilyData = {
    people: Person[];
    partnerships: Partnership[];
    parentChildRelationships: ParentChildRelationship[];
};
