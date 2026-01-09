import './profile-user.css';

export const ProfileUser = () => {
  return (
    <div className="profile-user">
      <h1 className="profile-title">Perfil</h1>

      <div className="profile-avatar">
        <img
          src="https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=200&h=200&fit=crop&crop=face"
          alt="Avatar"
        />
      </div>

      <p className="profile-name">Persona</p>
    </div>
  );
};