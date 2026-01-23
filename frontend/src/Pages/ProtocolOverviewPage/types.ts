import type { UserData } from "../../features/users/usersApi";

export interface Protocol {
    data: ProtocolData,
    date: string, // ISO time
    User: UserData,
    id: number,
    userId: number,
    attachments: Attachment[],
}

interface ProtocolData {
    comment: string,
    data: TestPoint[];
    chapters: Chapter[];
}

interface Chapter {
    identifier: ChapterIdentifier;
    name: string;
}

type ChapterIdentifier = `${number}.${number}`;

type TestPoint = (CheckBoxPoint | NumberPoint | TextPoint) & {
    name: string;
    chapter: ChapterIdentifier;
};

interface BasePoint {
    type: string;
}

interface CheckBoxPoint extends BasePoint {
    type: 'checkBox';
    checked: boolean;
}

interface NumberPoint extends BasePoint {
    type: 'number';
    value?: number;
}

interface TextPoint extends BasePoint {
    type: 'text';
    value: string;
}

export interface Attachment {
    id: number;
    name: string
    attachmentType: string
}
