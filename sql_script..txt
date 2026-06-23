CREATE SCHEMA IF NOT EXISTS hacker_news;

CREATE TABLE hacker_news.stories (
    id INT AUTO_INCREMENT PRIMARY KEY,       
    title VARCHAR(255),       
    url VARCHAR(255),    
    time DATETIME DEFAULT NULL,  
    points VARCHAR(255),
    author VARCHAR(255)
);

ALTER TABLE hacker_news.stories
ADD CONSTRAINT unique_title_url UNIQUE (title, url);