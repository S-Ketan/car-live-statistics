import { useState, type ChangeEvent } from "react";
import type { Attachment } from "../Pages/ProtocolOverviewPage/types";
import { API_URL } from "../features/utils";

interface Props {
    editable: boolean;
    attachment: Attachment;
}

export function AttachmentPreview({ editable, attachment }: Props) {

    const [file, setFile] = useState<File | undefined>()

    function onChange(e: ChangeEvent<HTMLInputElement>) {
        setFile(e.target.files?.[0])
    }

    function preview() {
        const type = attachment.attachmentType
        if (type.startsWith('image')) {
            return <img src={API_URL + "/attachments/" + attachment.id} alt="Attachment" crossOrigin={"anonymous"} width={300} />;
        } else if (type == 'application/pdf') {
            return <object width="100%" height="400" data={API_URL + "/attachments/110"} type="application/pdf">   </object>
        } else {
            return <p>No preview available</p>
        }
    }
    // <input type="file" disabled={!editable} onChange={onChange} />
    return (<>
        {preview()}
    </>)
}