import { NavLink } from 'react-router-dom';

export default function Sidebar({ navGroups, isOpen, onClose }) {
  return (
    <>
      <aside className={`ax-sidebar ${isOpen ? 'is-open' : ''}`}>
        <div className="ax-sidebar__brand">
          <div className="ax-sidebar__brand-mark">Ax</div>
          <div>
            <div className="ax-sidebar__brand-text">AcademiaX</div>
            <div className="ax-sidebar__brand-sub">Academic Suite</div>
          </div>
        </div>

        {navGroups.map((group) => (
          <div key={group.label}>
            <div className="ax-sidebar__section-label">{group.label}</div>
            <ul className="ax-nav">
              {group.items.map((item) => (
                <li className="ax-nav__item" key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `ax-nav__link ${isActive ? 'active' : ''}`}
                    onClick={onClose}
                  >
                    <i className={`bi ${item.icon}`} />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="ax-sidebar__footer">AcademiaX &copy; {new Date().getFullYear()}</div>
      </aside>
      <div className={`ax-sidebar-backdrop ${isOpen ? 'is-open' : ''}`} onClick={onClose} />
    </>
  );
}
