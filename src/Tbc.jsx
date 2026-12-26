export const Tbc = ({ children = 'to be confirmed' }) => <span className="tbc">{children}</span>;

// Shows a decided value, or "to be confirmed" while it is still null.
export const orTbc = (value) => value ?? <Tbc />;
