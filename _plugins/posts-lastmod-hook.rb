#!/usr/bin/env ruby
#
# Check for changed posts
# Los commits con [sin-fecha] en el mensaje no cuentan: sirven para cambios que no tocan el texto

Jekyll::Hooks.register :posts, :post_init do |post|

  filter = '--invert-grep --fixed-strings --grep="[sin-fecha]"'
  commit_num = `git rev-list --count #{ filter } HEAD "#{ post.path }"`

  if commit_num.to_i > 1
    lastmod_date = `git log -1 #{ filter } --pretty="%ad" --date=iso "#{ post.path }"`
    post.data['last_modified_at'] = lastmod_date
  end

end
