import { useNavigate } from 'react-router-dom';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import ArticleRoundedIcon from '@mui/icons-material/ArticleRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';

/**
 * Fixed mobile bottom navigation inspired by the TaskPlanet mobile app Social Page.
 */
export default function BottomNav({
  user,
  activeFilter,
  activeRoute = 'feed',
  onSelectFilter,
  onOpenCreate,
  onRequireAuth,
}) {
  const navigate = useNavigate();

  const goFilter = (filterKey, needsAuth = false) => {
    if (needsAuth && !user) {
      onRequireAuth('view your posts');
      return;
    }
    if (activeRoute !== 'feed') {
      navigate(`/?filter=${filterKey}`);
      return;
    }
    onSelectFilter(filterKey);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <nav className="tp-bottom-nav" aria-label="Bottom navigation">
      <button
        type="button"
        className={`tp-bottom-nav-btn ${activeRoute === 'feed' && activeFilter === 'all' ? 'active' : ''}`}
        onClick={() => goFilter('all')}
      >
        <HomeRoundedIcon sx={{ fontSize: 22 }} />
        <span>Feed</span>
      </button>

      <button
        type="button"
        className={`tp-bottom-nav-btn ${activeRoute === 'feed' && activeFilter === 'popular' ? 'active' : ''}`}
        onClick={() => goFilter('popular')}
      >
        <LocalFireDepartmentRoundedIcon sx={{ fontSize: 22 }} />
        <span>Popular</span>
      </button>

      <button
        type="button"
        className="tp-bottom-create-btn"
        aria-label="Create post"
        onClick={() => {
          if (!user) {
            onRequireAuth('create a post');
            return;
          }
          onOpenCreate();
        }}
      >
        <AddRoundedIcon sx={{ fontSize: 28 }} />
      </button>

      <button
        type="button"
        className={`tp-bottom-nav-btn ${activeRoute === 'feed' && activeFilter === 'mine' ? 'active' : ''}`}
        onClick={() => goFilter('mine', true)}
      >
        <ArticleRoundedIcon sx={{ fontSize: 22 }} />
        <span>Mine</span>
      </button>

      <button
        type="button"
        className={`tp-bottom-nav-btn ${activeRoute === 'profile' ? 'active' : ''}`}
        onClick={() => {
          if (!user) {
            onRequireAuth('view your profile');
            return;
          }
          navigate('/profile');
        }}
      >
        <PersonRoundedIcon sx={{ fontSize: 22 }} />
        <span>Profile</span>
      </button>
    </nav>
  );
}
