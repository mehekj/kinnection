import { TransformDiagnostic, ValidationCode } from "./graph";
import {
    duplicateParentChildRelationships,
    duplicatePartnerships,
    FamilyData,
    ParentChildRelationship,
    Partnership,
} from "./types";

function validDate(dateString: string): boolean {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
}

function validatePeople(familyData: FamilyData): TransformDiagnostic[] {
    const people = familyData.people;
    const peopleIds = new Set<string>();

    return people.flatMap((person, index) => {
        const diagnostics: TransformDiagnostic[] = [];

        const error = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "error",
                entityId: person.id,
                entityType: "person",
                path,
                message,
            });

        const warning = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "warning",
                entityId: person.id,
                entityType: "person",
                path,
                message,
            });

        const path = `people[${index}]`;
        if (person.id.trim().length === 0) {
            error(
                ValidationCode.INVALID_ID,
                path + ".id",
                "Person ID cannot be empty",
            );
        }

        if (peopleIds.has(person.id)) {
            error(
                ValidationCode.DUPLICATE_ID,
                path + ".id",
                `Duplicate person ID found: ${person.id}`,
            );
        }

        peopleIds.add(person.id);

        if (person.firstName.trim().length === 0) {
            error(
                ValidationCode.EMPTY_NAME,
                path + ".firstName",
                "First name cannot be empty",
            );
        }

        if (person.birthDate && !validDate(person.birthDate)) {
            warning(
                ValidationCode.INVALID_DATE,
                path + ".birthDate",
                `Invalid birth date: ${person.birthDate}`,
            );
        }

        if (person.deathDate && !validDate(person.deathDate)) {
            warning(
                ValidationCode.INVALID_DATE,
                path + ".deathDate",
                `Invalid death date: ${person.deathDate}`,
            );
        }

        if (person.deathDate && !person.isDeceased) {
            warning(
                ValidationCode.INVALID_DATE,
                path + ".deathDate",
                "Death date provided for a person who is not deceased",
            );
        }

        if (person.birthDate && person.deathDate) {
            const birthDate = new Date(person.birthDate);
            const deathDate = new Date(person.deathDate);
            if (deathDate < birthDate) {
                warning(
                    ValidationCode.INVALID_DATE,
                    path + ".deathDate",
                    "Death date is before birth date",
                );
            }
        }

        return diagnostics;
    });
}

function validatePartnerships(
    familyData: FamilyData,
    invalidPersonIds: Set<string>,
): TransformDiagnostic[] {
    const partnerships = familyData.partnerships;
    const people = familyData.people;
    const partnershipIds = new Map<string, Partnership>();

    return partnerships.flatMap((partnership, index) => {
        const diagnostics: TransformDiagnostic[] = [];

        const error = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "error",
                entityId: partnership.id,
                entityType: "partnership",
                path,
                message,
            });

        const warning = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "warning",
                entityId: partnership.id,
                entityType: "partnership",
                path,
                message,
            });

        const path = `partnerships[${index}]`;

        if (partnership.id.trim().length === 0) {
            error(
                ValidationCode.INVALID_ID,
                path + ".id",
                "Partnership ID cannot be empty",
            );
        }

        if (partnershipIds.has(partnership.id)) {
            error(
                ValidationCode.DUPLICATE_ID,
                path + ".id",
                `Duplicate partnership ID found: ${partnership.id}`,
            );
        }

        partnershipIds.set(partnership.id, partnership);

        const person1 = people.find((p) => p.id === partnership.person1Id);
        const person2 = people.find((p) => p.id === partnership.person2Id);

        if (!person1 || invalidPersonIds.has(partnership.person1Id)) {
            error(
                ValidationCode.INVALID_ID,
                path + ".person1Id",
                `Person 1 ID does not exist or is invalid: ${partnership.person1Id}`,
            );
        }

        if (!person2 || invalidPersonIds.has(partnership.person2Id)) {
            error(
                ValidationCode.INVALID_ID,
                path + ".person2Id",
                `Person 2 ID does not exist or is invalid: ${partnership.person2Id}`,
            );
        }

        if (person1 && person2 && person1.id === person2.id) {
            error(
                ValidationCode.INVALID_ID,
                path + ".person2Id",
                "A person cannot be in a partnership with themselves",
            );
        }

        if (
            partnerships.find(
                (p) =>
                    p.id !== partnership.id &&
                    duplicatePartnerships(p, partnership), // TODO optimize lookups by storing key hashes
            )
        ) {
            error(
                ValidationCode.DUPLICATE_RELATIONSHIP,
                path,
                "Duplicate partnership found",
            );
        }

        if (partnership.startDate && !validDate(partnership.startDate)) {
            warning(
                ValidationCode.INVALID_DATE,
                path + ".startDate",
                `Invalid start date: ${partnership.startDate}`,
            );
        }

        if (partnership.endDate && !validDate(partnership.endDate)) {
            warning(
                ValidationCode.INVALID_DATE,
                path + ".endDate",
                `Invalid end date: ${partnership.endDate}`,
            );
        }

        if (partnership.startDate && partnership.endDate) {
            const startDate = new Date(partnership.startDate);
            const endDate = new Date(partnership.endDate);
            if (startDate > endDate) {
                warning(
                    ValidationCode.INVALID_DATE,
                    path + ".startDate",
                    `Start date is after end date: ${partnership.startDate} > ${partnership.endDate}`,
                );
            }
        }

        return diagnostics;
    });
}

function validateParentChildRelationships(
    familyData: FamilyData,
    invalidPersonIds: Set<string>,
): TransformDiagnostic[] {
    const parentChildRelationships = familyData.parentChildRelationships;
    const people = familyData.people;
    const relationshipIds = new Map<string, ParentChildRelationship>();

    return parentChildRelationships.flatMap((relationship, index) => {
        const diagnostics: TransformDiagnostic[] = [];

        const error = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "error",
                entityId: relationship.id,
                entityType: "parentChild",
                path,
                message,
            });

        const warning = (code: ValidationCode, path: string, message: string) =>
            diagnostics.push({
                code,
                severity: "warning",
                entityId: relationship.id,
                entityType: "parentChild",
                path,
                message,
            });

        const path = `parentChildRelationships[${index}]`;

        if (relationship.id.trim().length === 0) {
            error(
                ValidationCode.INVALID_ID,
                path + ".id",
                "Parent-child relationship ID cannot be empty",
            );
        }

        if (relationshipIds.has(relationship.id)) {
            error(
                ValidationCode.DUPLICATE_ID,
                path + ".id",
                `Duplicate parent-child relationship ID found: ${relationship.id}`,
            );
        }

        relationshipIds.set(relationship.id, relationship);

        const parent = people.find((p) => p.id === relationship.parentId);
        const child = people.find((p) => p.id === relationship.childId);

        if (!parent || invalidPersonIds.has(relationship.parentId)) {
            error(
                ValidationCode.INVALID_ID,
                path + ".parentId",
                `Parent ID does not exist or is invalid: ${relationship.parentId}`,
            );
        }

        if (!child || invalidPersonIds.has(relationship.childId)) {
            error(
                ValidationCode.INVALID_ID,
                path + ".childId",
                `Child ID does not exist or is invalid: ${relationship.childId}`,
            );
        }

        if (parent && child && parent.id === child.id) {
            error(
                ValidationCode.INVALID_ID,
                path + ".childId",
                "A person cannot be their own parent",
            );
        }

        if (
            parentChildRelationships.find(
                (r) =>
                    r.id !== relationship.id &&
                    duplicateParentChildRelationships(r, relationship),
            )
        ) {
            error(
                ValidationCode.DUPLICATE_RELATIONSHIP,
                path,
                "Duplicate parent-child relationship found",
            );
        }

        if (parent && child && parent.birthDate && child.birthDate) {
            const parentBirthDate = new Date(parent.birthDate);
            const childBirthDate = new Date(child.birthDate);
            if (parentBirthDate > childBirthDate) {
                warning(
                    ValidationCode.INVALID_DATE,
                    path,
                    `Parent's birth date is after child's birth date: ${parent.birthDate} > ${child.birthDate}`,
                );
            }
        }

        return diagnostics;
    });
}

export function validateParentChildCycles(
    familyData: FamilyData,
): TransformDiagnostic[] {
    const diagnostics: TransformDiagnostic[] = [];
    return diagnostics;
}

export function validateFamilyData(
    familyData: FamilyData,
): TransformDiagnostic[] {
    const diagnostics: TransformDiagnostic[] = [];
    diagnostics.push(...validatePeople(familyData));

    const invalidPersonIds = new Set(
        diagnostics
            .filter((d) => d.entityType === "person" && d.severity === "error")
            .map((d) => d.entityId),
    );

    diagnostics.push(
        ...validatePartnerships(familyData, invalidPersonIds),
        ...validateParentChildRelationships(familyData, invalidPersonIds),
    );

    // TODO detect parent/child cycles

    return diagnostics;
}
