# Dockerfile — .NET 10 Web API (Kestrel)
# Build stage + runtime stage.
#
# Build context is the REPO ROOT (see docker-compose.yml). The projects live
# under src/server/src/<Project>/ — the paths below mirror that layout so the
# restored project references resolve identically after COPY.

# ---------- Build ----------
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src

# Restore NuGet packages first (layer caching)
COPY src/server/src/AiHub.Api/*.csproj src/server/src/AiHub.Api/
COPY src/server/src/AiHub.Domain/*.csproj src/server/src/AiHub.Domain/
COPY src/server/src/AiHub.Shared/*.csproj src/server/src/AiHub.Shared/
COPY src/server/src/AiHub.Jobs/*.csproj src/server/src/AiHub.Jobs/
RUN dotnet restore src/server/src/AiHub.Api/AiHub.Api.csproj

# Copy all source and build
COPY src/server/ src/server/
RUN dotnet publish src/server/src/AiHub.Api/AiHub.Api.csproj \
    -c Release -o /app/publish --no-restore

# ---------- Runtime ----------
FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 80
EXPOSE 443
ENTRYPOINT ["dotnet", "AiHub.Api.dll"]
