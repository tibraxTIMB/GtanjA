import unittest
from radio_factory_legacy_323 import build_legacy_request
class Legacy(unittest.TestCase):
    def setUp(self):
        self.api={"named_endpoints":{"/public_test":{"parameters":[{"label":l,"parameter_name":k,"component":c,"parameter_has_default":True,"type":{}} for l,k,c in [("Tags","tags","Textbox"),("Lyrics","words","Textbox"),("Audio Duration","seconds","Slider"),("Enable Audio2Audio","a2a","Checkbox")]],"returns":[{"component":"Audio","label":"Text2Music Generated Audio 1"}]}}}
        self.b={"lyrics":"[Vers 1]\nÅ, Tanja!\n[Refreng]\nHei"}
        self.s={"caption":"folk rock Nynorsk"}
        self.o={"paid":False,"attempts":1,"duration_seconds":150}
    def test_valid(self):
        n,a=build_legacy_request(self.api,self.b,self.s,self.o)
        self.assertEqual(n,"/public_test")
        self.assertEqual(a["words"],"[verse]\nÅ, Tanja!\n[chorus]\nHei")
        self.assertEqual(a["seconds"],150)
        self.assertFalse(a["a2a"])
    def test_paid(self):
        self.o["paid"]=True
        with self.assertRaises(ValueError):build_legacy_request(self.api,self.b,self.s,self.o)
    def test_ambiguous(self):
        self.api["named_endpoints"]["/another"]=self.api["named_endpoints"]["/public_test"]
        with self.assertRaises(RuntimeError):build_legacy_request(self.api,self.b,self.s,self.o)
if __name__=="__main__":unittest.main()
