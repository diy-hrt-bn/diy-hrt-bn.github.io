build:
	zola build && pagefind --site public --force-language bn
serve: build
	zola serve
check:
	zola check
