"use client";

import LogoutButton from "./LogoutButton";

const PageHeader = ({ userName }: { userName: string }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <h3>Welcome, {userName}!</h3>
      <LogoutButton />
    </div>
  );
};

export default PageHeader;
