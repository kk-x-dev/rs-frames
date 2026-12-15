import { lazy, Suspense } from "react";

import { StorefrontLayout } from "./Layout/StorefrontLayout";
import { HomePage } from "./pages/HomePage";
import { useScrollToHash } from "./hook/useScrollToHash";
import { Route, Routes } from "react-router";
import EditCollectionPage from "./admin/EditCollectionPage";
import ManageCollection from "./admin/ManageCollectionPage";
import EditFrameItemPage from "./admin/EditCollectionFrameItemPage";
import MangeItemsPage from "./admin/ManageItemsPage";
import { CreateCollectionFrameItemPage } from "./admin/CreateCollectionFrameItemPage";
import { CreateItemPage } from "./admin/CreateItemPage";
import EditItemPage from "./admin/EditItemPage";


const CollectionPage = lazy(() => import("./pages/CollectionPage"));
const AllFramesPage = lazy(() => import("./pages/AllFramesPage"));
const OurStoryPage = lazy(() => import("./pages/OurStoryPage"));
const ContactPage = lazy(() => import("./pages/ContactPage"));
const TestToast = lazy(() => import("./pages/TestToast"));


const AdminLayout = lazy(() => import("./Layout/AdminLayout"));
const AdminHomePage = lazy(() => import("./admin/AdminHomePage"));
const AdminCollectionPage = lazy(() => import("./admin/AdminCollectionPage"));
const CreateCollection = lazy(() => import("./admin/CreateCollectionPage"));




const PageLoader = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-black" />
  </div>
);

function App() {
  useScrollToHash();
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Storefront Routes (With Navbar & Footer) */}
        <Route element={<StorefrontLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/collection" element={<CollectionPage />} />
          <Route path="/all-frames" element={<AllFramesPage />} />
          <Route path="/our-story" element={<OurStoryPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/tt" element={<TestToast />} />
        </Route>

        {/* Simple Admin Routes (With AdminLayout only) */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminHomePage />} />
          <Route path="collection" element={<AdminCollectionPage />} />
          <Route path="collection/add-collection" element={<CreateCollection />} />
          <Route path="collection/edit-collection/:id" element={<EditCollectionPage />} />
          <Route path="collection/manage-collection/:id" element={<ManageCollection />} />
          <Route path="collection/manage-collection/:id/add-frames" element={<CreateCollectionFrameItemPage />} />
          <Route path="collection/manage-collection/:id/edit-frame/:frameId" element={<EditFrameItemPage />} />
          <Route path="manage-items" element={<MangeItemsPage />} />
          <Route path="manage-items/add-item/" element={<CreateItemPage />} />
          <Route path="manage-items/edit-item/:id" element={<EditItemPage />} />
        </Route>
      </Routes>
    </Suspense>
  )
}

export default App
