import React, { lazy } from 'react';
import { Route } from 'react-router-dom';
import AuthorIndex from 'Author/Index/AuthorIndex';

const Blocklist = lazy(() => import('Activity/Blocklist/Blocklist'));
const History = lazy(() => import('Activity/History/History'));
const Queue = lazy(() => import('Activity/Queue/Queue'));
const AuthorDetailsPage = lazy(
  () => import('Author/Details/AuthorDetailsPage')
);
const BookDetailsPage = lazy(() => import('Book/Details/BookDetailsPage'));
const BookIndex = lazy(() => import('Book/Index/BookIndex'));
const Bookshelf = lazy(() => import('Bookshelf/Bookshelf'));
const CalendarPage = lazy(() => import('Calendar/CalendarPage'));
const NotFound = lazy(() => import('Components/NotFound'));
const AddNewItem = lazy(() => import('Search/AddNewItem'));
const CustomFormatSettingsPage = lazy(
  () => import('Settings/CustomFormats/CustomFormatSettingsPage')
);
const DevelopmentSettings = lazy(
  () => import('Settings/Development/DevelopmentSettings')
);
const DownloadClientSettings = lazy(
  () => import('Settings/DownloadClients/DownloadClientSettings')
);
const GeneralSettings = lazy(() => import('Settings/General/GeneralSettings'));
const ImportListSettings = lazy(
  () => import('Settings/ImportLists/ImportListSettings')
);
const IndexerSettings = lazy(() => import('Settings/Indexers/IndexerSettings'));
const MediaManagement = lazy(
  () => import('Settings/MediaManagement/MediaManagement')
);
const MetadataSettings = lazy(
  () => import('Settings/Metadata/MetadataSettings')
);
const MetadataSourceSettings = lazy(
  () => import('Settings/MetadataSource/MetadataSourceSettings')
);
const NotificationSettings = lazy(
  () => import('Settings/Notifications/NotificationSettings')
);
const Profiles = lazy(() => import('Settings/Profiles/Profiles'));
const Quality = lazy(() => import('Settings/Quality/Quality'));
const Settings = lazy(() => import('Settings/Settings'));
const TagSettings = lazy(() => import('Settings/Tags/TagSettings'));
const UISettings = lazy(() => import('Settings/UI/UISettings'));
const Backups = lazy(() => import('System/Backup/Backups'));
const LogsTable = lazy(() => import('System/Events/LogsTable'));
const Logs = lazy(() => import('System/Logs/Logs'));
const Status = lazy(() => import('System/Status/Status'));
const Tasks = lazy(() => import('System/Tasks/Tasks'));
const Updates = lazy(() => import('System/Updates/Updates'));
const UnmappedFiles = lazy(() => import('UnmappedFiles/UnmappedFiles'));
const CutoffUnmet = lazy(() => import('Wanted/CutoffUnmet/CutoffUnmet'));
const Missing = lazy(() => import('Wanted/Missing/Missing'));

// The routes inside the page layout (App.js). Paths are relative to the URL base,
// which the router's basename adds. As in Sonarr b4b415731 (#8614), paths match
// whole: v5 matched a non-exact path as a prefix.
export function appRouteElements() {
  return (
    <>
      {/*
        Author
      */}

      <Route path="/" element={<AuthorIndex />} />

      <Route path="/authors" element={<AuthorIndex />} />

      <Route path="/add/search" element={<AddNewItem />} />

      <Route path="/shelf" element={<Bookshelf />} />

      <Route path="/books" element={<BookIndex />} />

      <Route path="/unmapped" element={<UnmappedFiles />} />

      <Route path="/author/:titleSlug" element={<AuthorDetailsPage />} />

      <Route path="/book/:titleSlug" element={<BookDetailsPage />} />

      {/*
        Calendar
      */}

      <Route path="/calendar" element={<CalendarPage />} />

      {/*
        Activity
      */}

      <Route path="/activity/history" element={<History />} />

      <Route path="/activity/queue" element={<Queue />} />

      <Route path="/activity/blocklist" element={<Blocklist />} />

      {/*
        Wanted
      */}

      <Route path="/wanted/missing" element={<Missing />} />

      <Route path="/wanted/cutoffunmet" element={<CutoffUnmet />} />

      {/*
        Settings
      */}

      <Route path="/settings" element={<Settings />} />

      <Route path="/settings/mediamanagement" element={<MediaManagement />} />

      <Route path="/settings/profiles" element={<Profiles />} />

      <Route path="/settings/quality" element={<Quality />} />

      <Route
        path="/settings/customformats"
        element={<CustomFormatSettingsPage />}
      />

      <Route path="/settings/indexers" element={<IndexerSettings />} />

      <Route
        path="/settings/downloadclients"
        element={<DownloadClientSettings />}
      />

      <Route path="/settings/importlists" element={<ImportListSettings />} />

      <Route path="/settings/connect" element={<NotificationSettings />} />

      <Route path="/settings/metadata" element={<MetadataSettings />} />

      <Route
        path="/settings/metadatasource"
        element={<MetadataSourceSettings />}
      />

      <Route path="/settings/tags" element={<TagSettings />} />

      <Route path="/settings/general" element={<GeneralSettings />} />

      <Route path="/settings/ui" element={<UISettings />} />

      <Route path="/settings/development" element={<DevelopmentSettings />} />

      {/*
        System
      */}

      <Route path="/system/status" element={<Status />} />

      <Route path="/system/tasks" element={<Tasks />} />

      <Route path="/system/backup" element={<Backups />} />

      <Route path="/system/updates" element={<Updates />} />

      <Route path="/system/events" element={<LogsTable />} />

      <Route path="/system/logs/files/*" element={<Logs />} />

      {/*
        Not Found
      */}

      <Route path="*" element={<NotFound />} />
    </>
  );
}
