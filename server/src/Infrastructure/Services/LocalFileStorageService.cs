using Application.Interfaces;

namespace Infrastructure.Services;

public class LocalFileStorageService : IFileStorageService
{
    private readonly string _storageRoot;

    public LocalFileStorageService(string storageRoot)
    {
        _storageRoot = storageRoot;
        
        if (!Directory.Exists(_storageRoot))
        {
            Directory.CreateDirectory(_storageRoot);
        }
    }

    public async Task<string> UploadAsync(Stream fileStream, string objectName, string contentType, CancellationToken ct = default)
    {
        var fullPath = GetSecureFullPath(objectName);
        var directory = Path.GetDirectoryName(fullPath);

        if (!string.IsNullOrWhiteSpace(directory) && !Directory.Exists(directory))
        {
            Directory.CreateDirectory(directory);
        }

        await using var fileStreamOutput = File.Create(fullPath);
        await fileStream.CopyToAsync(fileStreamOutput, ct);

        return objectName;
    }

    public Task<Stream> DownloadAsync(string objectName, CancellationToken ct = default)
    {
        var fullPath = GetSecureFullPath(objectName);

        if (!File.Exists(fullPath))
        {
            throw new FileNotFoundException($"File not found: {objectName}");
        }

        return Task.FromResult<Stream>(File.OpenRead(fullPath));
    }

    public Task DeleteAsync(string objectName, CancellationToken ct = default)
    {
        var fullPath = GetSecureFullPath(objectName);

        if (File.Exists(fullPath))
        {
            File.Delete(fullPath);
        }

        return Task.CompletedTask;
    }

    private string GetSecureFullPath(string objectName)
    {
        if (string.IsNullOrWhiteSpace(objectName))
        {
            throw new ArgumentException("Object name cannot be empty.", nameof(objectName));
        }

        var fullPath = Path.GetFullPath(Path.Combine(_storageRoot, objectName));
        var normalizedRoot = Path.GetFullPath(_storageRoot);

        if (!fullPath.StartsWith(normalizedRoot))
        {
            throw new InvalidOperationException("Invalid storage path - path traversal detected.");
        }

        return fullPath;
    }
}