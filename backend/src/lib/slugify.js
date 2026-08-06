function baseSlug(title) {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

// Garante unicidade em Course.slug anexando um sufixo numérico quando necessário.
async function slugify(title, prisma) {
  const slug = baseSlug(title);
  let candidate = slug;
  let counter = 1;

  while (await prisma.course.findUnique({ where: { slug: candidate } })) {
    counter += 1;
    candidate = `${slug}-${counter}`;
  }

  return candidate;
}

module.exports = slugify;
