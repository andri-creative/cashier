use laravel::config::database::{ConnectionConfig, Database};
use laravel::config::{self, Env};

#[config::section]
fn database(env: &Env) -> Database {
    let mut database = Database::from_env(env);

    if let Some(url) = env.get::<String>("REPORTING_DATABASE_URL") {
        database.add_connection("reporting", ConnectionConfig::new(url).max_connections(20));
    }

    database
}
