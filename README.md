# Note-named attachments

Note-named attachments is an Obsidian plugin that keeps new attachments alongside the note they belong to, in a folder named after that note.

For example, attachments added to `Notes/Ideas.md` are saved in `Notes/Ideas/`. The plugin creates the folder when needed and lets Obsidian handle filename collisions. It only changes where new attachments are saved; existing files are not moved.

## Enable it

Turn on **Use a folder named after the note** in the plugin's settings. You can also choose **In a folder named after the current note** under **Settings → Files & links → Default location for new attachments**.

While enabled, this location takes precedence over Obsidian's standard attachment-folder settings. When there is no current Markdown note, Obsidian's normal attachment location is used.
