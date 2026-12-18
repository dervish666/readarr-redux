using System.Collections.Generic;
using System.Linq;
using Microsoft.AspNetCore.Mvc;
using NLog;
using NzbDrone.Core.Books;
using NzbDrone.Core.MediaFiles;
using NzbDrone.Core.MediaFiles.BookImport.Manual;
using NzbDrone.Core.Qualities;
using Readarr.Http;

namespace Readarr.Api.V1.ManualImport
{
    [V1ApiController]
    public class ManualImportController : Controller
    {
        private readonly IAuthorService _authorService;
        private readonly IBookService _bookService;
        private readonly IEditionService _editionService;
        private readonly IManualImportService _manualImportService;
        private readonly Logger _logger;

        public ManualImportController(IManualImportService manualImportService,
                                  IAuthorService authorService,
                                  IEditionService editionService,
                                  IBookService bookService,
                                  Logger logger)
        {
            _authorService = authorService;
            _bookService = bookService;
            _editionService = editionService;
            _manualImportService = manualImportService;
            _logger = logger;
        }

        [HttpPost]
        public IActionResult UpdateItems(List<ManualImportUpdateResource> resource)
        {
            return Accepted(UpdateImportItems(resource));
        }

        [HttpGet]
        public List<ManualImportResource> GetMediaFiles(string folder, string downloadId, int? authorId, bool filterExistingFiles = true, bool replaceExistingFiles = true)
        {
            NzbDrone.Core.Books.Author author = null;

            if (authorId > 0)
            {
                author = _authorService.GetAuthor(authorId.Value);
            }

            var filter = filterExistingFiles ? FilterFilesType.Matched : FilterFilesType.None;

            return _manualImportService.GetMediaFiles(folder, downloadId, author, filter, replaceExistingFiles).ToResource().Select(AddQualityWeight).ToList();
        }

        private ManualImportResource AddQualityWeight(ManualImportResource item)
        {
            if (item.Quality != null)
            {
                item.QualityWeight = Quality.DefaultQualityDefinitions.Single(q => q.Quality == item.Quality.Quality).Weight;
                item.QualityWeight += item.Quality.Revision.Real * 10;
                item.QualityWeight += item.Quality.Revision.Version;
            }

            return item;
        }

        private List<ManualImportResource> UpdateImportItems(List<ManualImportUpdateResource> resources)
        {
            var authorIds = resources.Where(r => r.AuthorId.HasValue).Select(r => r.AuthorId.Value).Distinct().ToList();
            var authorsById = authorIds.Any()
                ? _authorService.GetAuthors(authorIds).ToDictionary(a => a.Id)
                : new Dictionary<int, NzbDrone.Core.Books.Author>();

            var bookIds = resources.Where(r => r.BookId.HasValue).Select(r => r.BookId.Value).Distinct().ToList();
            var booksById = bookIds.Any()
                ? _bookService.GetBooks(bookIds).ToDictionary(b => b.Id)
                : new Dictionary<int, NzbDrone.Core.Books.Book>();

            var editionsByForeignId = new Dictionary<string, NzbDrone.Core.Books.Edition>();

            var items = new List<ManualImportItem>(resources.Count);
            foreach (var resource in resources)
            {
                NzbDrone.Core.Books.Author author = null;
                if (resource.AuthorId.HasValue)
                {
                    authorsById.TryGetValue(resource.AuthorId.Value, out author);
                }

                NzbDrone.Core.Books.Book book = null;
                if (resource.BookId.HasValue)
                {
                    booksById.TryGetValue(resource.BookId.Value, out book);
                }

                NzbDrone.Core.Books.Edition edition = null;
                if (resource.ForeignEditionId != null)
                {
                    if (!editionsByForeignId.TryGetValue(resource.ForeignEditionId, out edition))
                    {
                        edition = _editionService.GetEditionByForeignEditionId(resource.ForeignEditionId);
                        editionsByForeignId[resource.ForeignEditionId] = edition;
                    }
                }

                items.Add(new ManualImportItem
                {
                    Id = resource.Id,
                    Path = resource.Path,
                    Name = resource.Name,
                    Author = author,
                    Book = book,
                    Edition = edition,
                    Quality = resource.Quality,
                    ReleaseGroup = resource.ReleaseGroup,
                    IndexerFlags = resource.IndexerFlags,
                    DownloadId = resource.DownloadId,
                    AdditionalFile = resource.AdditionalFile,
                    ReplaceExistingFiles = resource.ReplaceExistingFiles,
                    DisableReleaseSwitching = resource.DisableReleaseSwitching
                });
            }

            return _manualImportService.UpdateItems(items).Select(x => x.ToResource()).ToList();
        }
    }
}
