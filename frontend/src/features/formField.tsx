import { useEffect, useState } from "react"

export default function FormField() {
    const [a, setA] = useState('foobar');
    return (<label>Nutzer < input type="text" defaultValue={42} /> </label>);
}
