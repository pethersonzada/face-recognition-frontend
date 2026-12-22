'use client';
import Studio from './Studio';
import { localTransport } from './transport.mjs';
export default function StudioPage() { return <Studio transport={localTransport}/>; }
