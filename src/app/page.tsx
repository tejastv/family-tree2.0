'use client';

import KinfolkMapper from "@/components/kinfolk-mapper";
import { ReactFlowProvider } from "reactflow";

export default function Home() {
  return (
    <ReactFlowProvider>
      <KinfolkMapper />
    </ReactFlowProvider>
  );
}
