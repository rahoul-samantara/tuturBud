const token = 'sbp_92d3b90760923b1be0c69770d5b748aa7c6993fb';

async function listProjects() {
  const response = await fetch('https://api.supabase.com/v1/projects', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  if (!response.ok) {
    console.error('Error fetching projects:', await response.text());
    return;
  }
  const projects = await response.json();
  console.log(JSON.stringify(projects, null, 2));
}

listProjects();
