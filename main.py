from fastapi import FastAPI, HTTPException
import sqlite3
import random

api = FastAPI()

#this line below is the app is called a decorator
@api.get("/") #this is root directory
def root():
    return {"Hello": "World"}

@api.get("/api/hiiii") #get is used to receive data from a server
#So this is where the backend is. I can now putting any amount of computation here and return it with this function
#I think it has to be in JSON?
def hi(): 
    return {"Hi": "Nico"}

articles = []

@api.post('/articles') #post is used to send data to a server
#So after I add data to the server I'm assuming it all disappears once the server stops running? Do you have to 
#do periodic backups to save the data?
#Every single reload of the server loses the data upon some experimentation ...
def add_item(article: str):
    articles.append(article)
    return articles

@api.get('/api/browse')
def get_20(page: int = 0, limit: int = 20, category: str | None = None,
           source: str | None = None, q: str | None = None):
    """
    Return one page of articles, optionally filtered and/or searched.

    Query parameters (all optional):
      - page:     0-based page number (default 0). Rows skipped = page * limit.
      - limit:    articles per page (default 20, must be >= 1, no upper cap).
      - category: only articles tagged with this violation category,
                  e.g. "immigration_and_deportations". Exact match.
      - source:   only articles whose source_name equals this exactly.
      - q:        full-text search over article_name, summary,
                  violation_description and source_name. Every word must
                  appear (words are ANDed); punctuation is treated as plain text.

    Filters combine with AND. Unknown category/source values are not an
    error, they just match nothing.

    Ordering:
      - with q:    by search relevance (title matches count most, then
                   violation_description, then summary/source), ties by id.
      - without q: newest publication_date first, ties by id.

    Response: 200 with a JSON list (possibly empty) of article objects:
      [
        {
          "id":                    int,
          "article_name":          str,
          "publication_date":      str,         # "YYYY-MM-DD"
          "source_name":           str,
          "source_url":            str,
          "citation":              str,
          "violation_description": str,
          "summary":               str,
          "classification":        str | null,  # social_contradiction | norm_violation |
                                                # unlawful | unconstitutional | temporary_ruling
          "contributor_id":        int | null,
          "date_added":            str,         # "YYYY-MM-DD HH:MM:SS" (UTC)
          "categories":            list[str]    # [] if the article has none
        },
        ...
      ]
    The list has at most `limit` items. No total count is returned; a page
    with fewer than `limit` items (or an empty list) means there are no more.

    Errors:
      - 400 (no detail) if page < 0 or limit < 1.
      - 400 {"detail": "Invalid search term"} if SQLite rejects the search.
      - 422 (FastAPI) if page/limit aren't integers.
    """
    if page < 0 or limit < 1:
        raise HTTPException(status_code=400)

    # wrap each word in double quotes so FTS5 treats it as plain text
    # (otherwise input like don't, "  or  AND  is a syntax error)
    # quoted words separated by spaces are still ANDed together
    match = None
    if q and q.strip():
        match = " ".join('"' + tok.replace('"', '""') + '"' for tok in q.split())

    # search: rows come from the FTS table, ranked by relevance (bm25)
    # browse: rows come straight from articles, newest first
    # MATCH can't use the "? IS NULL OR" trick, so the FROM / ORDER BY change based on whether there's a search
    if match:
        from_clause = "FROM articles_fts JOIN articles a ON a.id = articles_fts.rowid"
        search_clause = "AND articles_fts MATCH ?"
        order_clause = "ORDER BY bm25(articles_fts, 10.0, 1.0, 2.0), a.id"
        search_params = (match,)
    else:
        from_clause = "FROM articles a"
        search_clause = ""
        order_clause = "ORDER BY a.publication_date DESC, a.id"
        search_params = ()

    # LIMIT = how many rows to return, OFFSET = how many rows to skip first
    # if category/source is None that part of the WHERE is always true, so no filter is applied
    # EXISTS (instead of JOIN) so an article with multiple categories isn't returned twice
    # GROUP_CONCAT squashes all of an article's categories into one comma separated string
    sql = f"""
        SELECT a.*,
            (SELECT GROUP_CONCAT(violation_category)
             FROM article_categories
             WHERE article_id = a.id) AS categories
        {from_clause}
        WHERE (? IS NULL OR EXISTS (
            SELECT 1
            FROM article_categories ac
            WHERE ac.article_id = a.id AND ac.violation_category = ?
        ))
        AND (? IS NULL OR a.source_name = ?)
        {search_clause}
        {order_clause}
        LIMIT ? OFFSET ?
        """
    params = (category, category, source, source, *search_params, limit, page * limit)

    con = sqlite3.connect("articles.db")
    con.row_factory = sqlite3.Row
    cur = con.cursor()
    try:
        cur.execute(sql, params)
        rows = cur.fetchall()
    except sqlite3.OperationalError:
        raise HTTPException(status_code=400, detail="Invalid search term")
    finally:
        con.close()

    results = []
    for row in rows:
        article = dict(row)
        # split back into a list, articles with no categories get []
        article["categories"] = article["categories"].split(",") if article["categories"] else []
        results.append(article)
    return results

#list of every source in the DB with how many articles each has, for the source filter dropdown
#most common sources first
@api.get('/api/sources')
def get_sources():
    con = sqlite3.connect("articles.db")
    con.row_factory = sqlite3.Row
    try:
        rows = con.execute(
            """
            SELECT source_name, COUNT(*) AS count
            FROM articles
            WHERE source_name IS NOT NULL
            GROUP BY source_name
            ORDER BY count DESC, source_name
            """
        ).fetchall()
    finally:
        con.close()
    return [dict(row) for row in rows]

#OLD just gives you a random article
@api.get('/articles/{cat}')
def get_article(cat : str):
    con = sqlite3.connect("articles.db")
    con.row_factory = sqlite3.Row  # lets you access columns by name: row["article_name"]
    cur = con.cursor()

    cur.execute(
        """
        SELECT a.*
        FROM articles a
        JOIN article_categories ac ON ac.article_id = a.id
        WHERE ac.violation_category = ?
        ORDER BY a.publication_date
        """,
        (cat,),
    )
    rows = cur.fetchall()
    ri = random.randint(0, len(rows) - 1)
    con.close()
    if not rows:
        raise HTTPException(status_code=404)
    
    return [rows[ri]["article_name"], rows[ri]["summary"]]

#Get for Homepage

    


@api.get('/articles_list/{article_num}')
# so I think the brackets meaning it can be passable as an argument
# it looks like the var below needs to exactly match the argument passed namespace
def get_article_list(article_num: int): #if you specify type hint in arg, fastapi will change it for u
    if article_num < len(articles):
        return articles[article_num]
    else:
        #So if this doesn't match HTTPExcpetions syntax or validity wont error j basic internal error message
        raise HTTPException(status_code=404)



#Define a get request that gets a random article in the DB from the 
#passd in category






"""

Use Uvicorn to run server of app,
run 'uvicorn main:api --reload' to run the app's server with auto reload flag

HTTP status codes are something YOU need to return. Follow guidelines for what everyone will understand

What makes fastapi fast is that it uses asynchronous programming, can execute computation during
i/o downtime (while request is getting processed on backed)

When fastapi:
    -Django if comprehensive framework for not coding from scratch, batteries included
    -Flask for maximum simplicity and simplicity, you get nothing and can do everything
    -FastAPI, high performance api, simple api

Front end sends requests to API, gets responses, and does displays this to user

aynchronous and synchronous functions:
    -async keyword added to to funciton below decorator to make a request asynchronous
    -I don't think I need to use any async?
    -Fastapi will still be asynchronous even if you define no endpoints as 
    async because of how it is built

path parameter: specified in path with /'param' and in fastapi ast /{param_name}
query parameter: specified in path with ?var_name=arg and in fastapi with simply var_name in fun below decorator (w default)
    -You need to specify correct type hint in function argument.

To get to UI to mess around with getting and posting j add /docs to localhost URL

Can't have two methods with the same url



Create table for FTS5 search:

CREATE VIRTUAL TABLE articles_fts USING fts5(
    article_name, summary, violation_description,
    content='articles', content_rowid='id',
    tokenize='porter unicode61'
);

So searches through article name, summary, and violation_description for the keyword

Creates triggers to add articles to fts on insertion into articles


To index all the existing articles in one step:
INSERT INTO articles_fts(articles_fts) VALUES('rebuild');


Select article_name FROM articles_fts WHERE articles_fts MATCH 'deportation' ORDER BY bm25(articles_fts, 10.0, 1.0, 2.0);

bm25() scores each match, the numbers are fts are the weights assigned to each column, so article_name counts 10x, then summmary 1x, violation description 2x

From claude on how to get snippet:

SELECT a.id, a.article_name, a.publication_date,
       snippet(articles_fts, 1, '<mark>', '</mark>', '…', 12) AS excerpt
FROM articles_fts
JOIN articles a ON a.id = articles_fts.rowid
WHERE articles_fts MATCH ?
ORDER BY bm25(articles_fts, 10.0, 1.0, 2.0, 0.5)
LIMIT 20;


Query all the article data from a search:


SELECT *
FROM articles_fts WHERE articles_fts 
MATCH ? 
ORDER BY bm25(articles_fts, 10.0, 1.0, 2.0);


SELECT a.*
FROM articles_fts
JOIN articles a ON a.id = articles_fts.rowid
WHERE articles_fts MATCH 'deportations'
ORDER BY bm25(articles_fts, 10.0, 1.0, 2.0)
LIMIT 20;

avg violation length is : 259.1646191646192 characters
avg summary length is : 391.6928746928747 characters

Project Development timeline over the next few weeks:

11.29: MVP mockup to show to others
    -How to balance learning with getting the product done within this

Week of 11.29
    -get feedback from DS libarians/ students

12.11: In class presentation about Democratic Erosion Archive

Images for site:

https://www.flickr.com/photos/zedzap/21633889994/in/photostream/ -- democracy Nick kenrick
https://www.flickr.com/photos/43062973@N00/40720480973 -- statue liberty fildes


Next step: create database to csv for download

Core feedback summed up:
    -feature additions
        -have download csv of article names
        -add additional feature options: date, actual event
        - violation type should go in each article blurb
    -Data
        -Include detailed methodology of collection
        -Define mission and purpose clearly on website




"""

#TODO  Look into additional uneccesary trigger for source_name
#TODO change raw source name to string method, currently hardcoded, when new sources get added might break