// src/components/TableSection.jsx
import React from 'react';

export default function TableSection() {
  return (
    <div className="bg-white border-t p-4 text-sm overflow-x-auto">
      <h3 className="font-bold mb-2">Report Table</h3>
      <table className="min-w-full table-auto border">
        <thead>
          <tr className="bg-gray-100">
            <th className="border px-2 py-1">ID</th>
            <th className="border px-2 py-1">Name</th>
            <th className="border px-2 py-1">Value</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="border px-2 py-1">1</td>
            <td className="border px-2 py-1">Example</td>
            <td className="border px-2 py-1">123</td>
          </tr>
          <tr>
            <td className="border px-2 py-1">1</td>
            <td className="border px-2 py-1">Example</td>
            <td className="border px-2 py-1">123</td>
          </tr>
          <tr>
            <td className="border px-2 py-1">1</td>
            <td className="border px-2 py-1">Example</td>
            <td className="border px-2 py-1">123</td>
          </tr>
          <tr>
            <td className="border px-2 py-1">1</td>
            <td className="border px-2 py-1">Example</td>
            <td className="border px-2 py-1">123</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
