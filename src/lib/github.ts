
interface RepoDetails {
  description: string | null
  language: string | null
  homepage: string | null
  topics: string[]
}

export async function getRepoDetails(owner: string, repo: string): Promise<RepoDetails | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${owner}/${repo}`, {
      next: { revalidate: 3600 } // Revalidate every hour
    })
    
    if (!res.ok) {
      // console.error(`Failed to fetch repo ${owner}/${repo}: ${res.statusText}`)
      return null
    }
    
    const data = await res.json()
    return {
      description: data.description,
      language: data.language,
      homepage: data.homepage,
      topics: data.topics || []
    }
  } catch (error) {
    console.error(`Error fetching repo ${owner}/${repo}:`, error)
    return null
  }
}
