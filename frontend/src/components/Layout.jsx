/** @file Shared application shell for pages that use app navigation. */

import React from 'react';
import Header from './Header';
import Sidebar from './Sidebar';

/**
 * Wraps main app pages with the shared header, sidebar, and content area.
 *
 * @param {{ children: React.ReactNode }} props Component props.
 * @returns {JSX.Element} The shared application layout.
 */
function Layout({ children }) {
  return (
    <div className="app-container">
      <Header />
      <div className="layout">
        <Sidebar />
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}

export default Layout;
