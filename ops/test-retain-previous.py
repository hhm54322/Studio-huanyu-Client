"""Simulate deployment rotation away from live files."""
from pathlib import Path
from tempfile import TemporaryDirectory
import importlib.util, sys, unittest, json

spec = importlib.util.spec_from_file_location('retain', Path(__file__).with_name('retain-previous.py'))
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

class Rotate(unittest.TestCase):
    def setUp(self):
        tmp = TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        root = Path(tmp.name).resolve()
        m.RELEASES, m.BACKUPS, m.WWW = [root/d for d in ['releases','backups','www']]
        for d in [m.RELEASES,m.BACKUPS,m.WWW]:
            d.mkdir()
        m.REVIEW=m.WWW/'huanyu-expert-review'
        m.LEGACY_DEMO=m.WWW/'huanyu-expert-demo-backup-20261013-input-v4'
        m.STORES={c:(prefix,root/c,marker) for c,(prefix,_,marker) in m.STORES.items()}
        self.file=root/'api/dist/server.js'
        self.file.parent.mkdir(parents=True)
        self.file.write_text('first')
        self.a,self.b='20261216000001','20261216000002'
        self.prev=m.BACKUPS/f'server-before-{self.a}.tar.gz'
        self.next=m.BACKUPS/f'server-before-{self.b}.tar.gz'
        m.snapshot('api',self.a)
        self.file.write_text('second')
        m.snapshot('api',self.b)

    def test_rotate(self):
        with self.assertRaises(SystemExit):
            m.plan('api',self.b)
        self.file.write_text('third')
        other=m.BACKUPS/f'website-before-{self.a}.tar.gz'
        other.touch()
        self.assertEqual(m.plan('api',self.b),[self.prev])
        sys.argv=['retain','verified','api',self.b]
        m.main()
        self.assertTrue(other.exists() and self.next.exists() and not self.prev.exists())
        self.assertEqual(m.plan('api',self.b),[])

    def test_bad_archive(self):
        self.file.write_text('third')
        self.next.write_bytes(b'corrupt')
        with self.assertRaises(m.tarfile.ReadError):
            m.plan('api',self.b)
        self.assertTrue(self.prev.exists())

    def test_review(self):
        versions=[m.WWW/('huanyu-expert-review-'+v) for v in ['20261001000000',self.a,self.b]]
        for d in versions:
            (d/'assets').mkdir(parents=True)
            (d/'index.html').touch()
            (d/'assets/index.js').touch()
        m.REVIEW.symlink_to(versions[2])
        (m.RELEASES/self.b/'expert-previous-target.txt').write_text(str(versions[1]))
        self.assertEqual(m.plan('review',self.b),versions[:1])

if __name__=='__main__':
    unittest.main()
