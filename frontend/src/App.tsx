import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';

function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Layout>
          <Dashboard />
        </Layout>
      </MotionConfig>
    </ThemeProvider>
  );
}

export default App;
