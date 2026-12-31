import {
    type ParentChildRelationship,
    type Partnership,
    type Person,
} from "@/lib/kinnection/types";

export type PersonNode = {
    id: string;
    kind: "person";
    person: Person;
};

export type JunctionNode = {
    id: string;
    kind: "junction";
    junctionType: "partnership" | "parentChild";
};

export type GraphNode = PersonNode | JunctionNode;

export type PartnershipEdge = {
    id: string;
    kind: "partnership";
    source: string;
    target: string;
    relationship: Partnership;
};

export type ParentChildEdge = {
    id: string;
    kind: "parentChild";
    source: string;
    target: string;
    relationship: ParentChildRelationship;
};

export type GraphEdge = PartnershipEdge | ParentChildEdge;

export type FamilyGraph = {
    nodes: GraphNode[];
    edges: GraphEdge[];
};

export const ValidationCode = {
    INVALID_ID: "INVALID_ID",
    DUPLICATE_ID: "DUPLICATE_ID",
    EMPTY_NAME: "EMPTY_NAME",
    INVALID_DATE: "INVALID_DATE",
    DUPLICATE_RELATIONSHIP: "DUPLICATE_RELATIONSHIP",
} as const;

export type ValidationCode =
    (typeof ValidationCode)[keyof typeof ValidationCode];

export type TransformDiagnostic = {
    code: ValidationCode;
    severity: "error" | "warning";
    entityId: string;
    entityType: "person" | "partnership" | "parentChild";
    path: string;
    message: string;
};

export type TransformResult = {
    graph: FamilyGraph;
    diagnostics: TransformDiagnostic[];
};
