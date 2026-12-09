import { HeroSection } from '../components/HeroSection';
import { CollectionPage } from './CollectionPage';
import { OurStoryPage } from './OurStoryPage';
import { ContactPage } from './ContactPage';
import { AllFramesPage } from './AllFramesPage';


export const HomePage = () => {
  

  return (
    <div className="flex flex-col divide-y divide-base-300 w-full max-w-7xl">
      <HeroSection />
      <CollectionPage />
      <OurStoryPage />
      <AllFramesPage />
      <ContactPage />
    </div>
    )
}
export default HomePage
