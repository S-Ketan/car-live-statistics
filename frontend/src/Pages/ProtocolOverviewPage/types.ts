export interface Protocol {
    data: ProtocolData,
    date: Date,
    user: User,
    comment: string,
    id: number,
}

interface User {
    id: number,
    name: string,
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
